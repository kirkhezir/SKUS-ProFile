"""
Service orchestration for coordinating complex operations across multiple domains.
Provides workflow management and inter-service communication.
"""

import logging
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Any, Callable, Dict, List, Optional, Union

from .cross_cutting_concerns import (
    ApplicationError,
    AuditLogger,
    BusinessRuleViolationError,
    IErrorHandler,
    SecurityContext,
)
from .transaction_manager import ITransactionManager

logger = logging.getLogger(__name__)


class WorkflowStepStatus(Enum):
    """Status of workflow step execution."""

    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    SKIPPED = "skipped"
    COMPENSATED = "compensated"


@dataclass
class WorkflowStep:
    """Represents a single step in a workflow."""

    name: str
    action: Callable
    compensation_action: Optional[Callable] = None
    dependencies: List[str] = field(default_factory=list)
    status: WorkflowStepStatus = WorkflowStepStatus.PENDING
    result: Any = None
    error: Optional[Exception] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None


@dataclass
class WorkflowContext:
    """Context shared across workflow steps."""

    data: Dict[str, Any] = field(default_factory=dict)
    user_id: Optional[int] = None
    church_id: Optional[int] = None
    correlation_id: Optional[str] = None


class IWorkflowEngine(ABC):
    """Interface for workflow orchestration."""

    @abstractmethod
    async def execute_workflow(
        self, workflow_name: str, steps: List[WorkflowStep], context: WorkflowContext
    ) -> Dict[str, Any]:
        """Execute a workflow with compensation handling."""
        pass


class WorkflowEngine(IWorkflowEngine):
    """
    Workflow orchestration engine.

    Executes complex business processes with automatic compensation
    and transaction management.
    """

    def __init__(
        self,
        transaction_manager: ITransactionManager,
        error_handler: IErrorHandler,
        audit_logger: AuditLogger,
        security_context: SecurityContext,
    ):
        self.transaction_manager = transaction_manager
        self.error_handler = error_handler
        self.audit_logger = audit_logger
        self.security_context = security_context

    async def execute_workflow(
        self, workflow_name: str, steps: List[WorkflowStep], context: WorkflowContext
    ) -> Dict[str, Any]:
        """
        Execute a workflow with automatic compensation on failure.

        Args:
            workflow_name: Name of the workflow
            steps: List of workflow steps to execute
            context: Shared context across steps

        Returns:
            Dictionary containing workflow results
        """
        workflow_id = (
            context.correlation_id or f"{workflow_name}_{datetime.utcnow().isoformat()}"
        )
        completed_steps = []

        logger.info(f"Starting workflow: {workflow_name} (ID: {workflow_id})")

        await self.audit_logger.log_system_event(
            event_type="WORKFLOW_STARTED",
            description=f"Workflow {workflow_name} started",
            details={
                "workflow_id": workflow_id,
                "user_id": context.user_id,
                "church_id": context.church_id,
                "step_count": len(steps),
            },
        )

        try:
            async with self.transaction_manager.transaction():
                # Build dependency graph
                dependency_graph = self._build_dependency_graph(steps)

                # Execute steps in dependency order
                for step in dependency_graph:
                    await self._execute_step(step, context, workflow_id)
                    completed_steps.append(step)

                logger.info(f"Workflow completed successfully: {workflow_name}")

                await self.audit_logger.log_system_event(
                    event_type="WORKFLOW_COMPLETED",
                    description=f"Workflow {workflow_name} completed successfully",
                    details={"workflow_id": workflow_id},
                )

                return {
                    "workflow_id": workflow_id,
                    "status": "completed",
                    "results": {step.name: step.result for step in steps},
                    "context": context.data,
                }

        except Exception as e:
            logger.error(f"Workflow failed: {workflow_name} - {str(e)}")

            await self.error_handler.handle_error(
                e, {"workflow_name": workflow_name, "workflow_id": workflow_id}
            )

            # Execute compensation for completed steps in reverse order
            await self._compensate_workflow(completed_steps, context, workflow_id)

            await self.audit_logger.log_system_event(
                event_type="WORKFLOW_FAILED",
                description=f"Workflow {workflow_name} failed and was compensated",
                details={
                    "workflow_id": workflow_id,
                    "error": str(e),
                    "compensated_steps": len(completed_steps),
                },
            )

            raise

    def _build_dependency_graph(self, steps: List[WorkflowStep]) -> List[WorkflowStep]:
        """
        Build execution order based on step dependencies.

        Args:
            steps: List of workflow steps

        Returns:
            Steps ordered by dependencies
        """
        step_map = {step.name: step for step in steps}
        visited = set()
        result = []

        def visit(step_name: str):
            if step_name in visited:
                return

            step = step_map.get(step_name)
            if not step:
                raise BusinessRuleViolationError(
                    f"Unknown step dependency: {step_name}"
                )

            # Visit dependencies first
            for dep in step.dependencies:
                visit(dep)

            visited.add(step_name)
            result.append(step)

        # Visit all steps
        for step in steps:
            visit(step.name)

        return result

    async def _execute_step(
        self, step: WorkflowStep, context: WorkflowContext, workflow_id: str
    ) -> None:
        """
        Execute a single workflow step.

        Args:
            step: The step to execute
            context: Workflow context
            workflow_id: Unique workflow identifier
        """
        step.status = WorkflowStepStatus.RUNNING
        step.started_at = datetime.utcnow()

        logger.debug(f"Executing step: {step.name} in workflow {workflow_id}")

        try:
            # Execute the step action
            step.result = await step.action(context)
            step.status = WorkflowStepStatus.COMPLETED
            step.completed_at = datetime.utcnow()

            logger.debug(f"Step completed: {step.name}")

        except Exception as e:
            step.status = WorkflowStepStatus.FAILED
            step.error = e
            step.completed_at = datetime.utcnow()

            logger.error(f"Step failed: {step.name} - {str(e)}")
            raise

    async def _compensate_workflow(
        self,
        completed_steps: List[WorkflowStep],
        context: WorkflowContext,
        workflow_id: str,
    ) -> None:
        """
        Execute compensation actions for completed steps in reverse order.

        Args:
            completed_steps: Steps that were successfully completed
            context: Workflow context
            workflow_id: Unique workflow identifier
        """
        logger.info(f"Starting compensation for workflow: {workflow_id}")

        # Execute compensation in reverse order
        for step in reversed(completed_steps):
            if step.compensation_action and step.status == WorkflowStepStatus.COMPLETED:
                try:
                    logger.debug(f"Compensating step: {step.name}")
                    await step.compensation_action(context, step.result)
                    step.status = WorkflowStepStatus.COMPENSATED

                except Exception as e:
                    logger.error(f"Compensation failed for step {step.name}: {str(e)}")
                    # Continue with other compensations even if one fails
                    await self.error_handler.handle_error(
                        e,
                        {
                            "step_name": step.name,
                            "workflow_id": workflow_id,
                            "compensation": True,
                        },
                    )


class ServiceOrchestrator:
    """
    High-level service orchestrator for complex business operations.

    Coordinates operations across multiple application services using workflows.
    """

    def __init__(
        self,
        workflow_engine: IWorkflowEngine,
        auth_service: Any,
        member_service: Any,
        church_service: Any = None,
        event_service: Any = None,
        activity_service: Any = None,
    ):
        self.workflow_engine = workflow_engine
        self.auth_service = auth_service
        self.member_service = member_service
        self.church_service = church_service
        self.event_service = event_service
        self.activity_service = activity_service

    async def complete_member_onboarding(
        self, registration_data: Dict[str, Any], user_id: int
    ) -> Dict[str, Any]:
        """
        Complete member onboarding workflow.

        Steps:
        1. Create user account
        2. Create member profile
        3. Assign to church
        4. Send welcome email
        5. Log initial activity
        """
        context = WorkflowContext(
            data=registration_data,
            user_id=user_id,
            correlation_id=f"onboarding_{user_id}_{datetime.utcnow().timestamp()}",
        )

        steps = [
            WorkflowStep(
                name="create_user",
                action=self._create_user_step,
                compensation_action=self._delete_user_compensation,
            ),
            WorkflowStep(
                name="create_member",
                action=self._create_member_step,
                compensation_action=self._delete_member_compensation,
                dependencies=["create_user"],
            ),
            WorkflowStep(
                name="assign_church",
                action=self._assign_church_step,
                compensation_action=self._unassign_church_compensation,
                dependencies=["create_member"],
            ),
            WorkflowStep(
                name="send_welcome_email",
                action=self._send_welcome_email_step,
                dependencies=["assign_church"],
            ),
            WorkflowStep(
                name="log_onboarding_activity",
                action=self._log_onboarding_activity_step,
                dependencies=["send_welcome_email"],
            ),
        ]

        return await self.workflow_engine.execute_workflow(
            "member_onboarding", steps, context
        )

    async def transfer_member_between_churches(
        self, member_id: int, from_church_id: int, to_church_id: int, user_id: int
    ) -> Dict[str, Any]:
        """
        Transfer member between churches workflow.

        Steps:
        1. Validate transfer eligibility
        2. Update member church assignment
        3. Transfer related records
        4. Notify both churches
        5. Log transfer activity
        """
        context = WorkflowContext(
            data={
                "member_id": member_id,
                "from_church_id": from_church_id,
                "to_church_id": to_church_id,
            },
            user_id=user_id,
            correlation_id=f"transfer_{member_id}_{datetime.utcnow().timestamp()}",
        )

        steps = [
            WorkflowStep(name="validate_transfer", action=self._validate_transfer_step),
            WorkflowStep(
                name="update_member_church",
                action=self._update_member_church_step,
                compensation_action=self._revert_member_church_compensation,
                dependencies=["validate_transfer"],
            ),
            WorkflowStep(
                name="transfer_records",
                action=self._transfer_records_step,
                compensation_action=self._revert_transfer_records_compensation,
                dependencies=["update_member_church"],
            ),
            WorkflowStep(
                name="notify_churches",
                action=self._notify_churches_step,
                dependencies=["transfer_records"],
            ),
            WorkflowStep(
                name="log_transfer_activity",
                action=self._log_transfer_activity_step,
                dependencies=["notify_churches"],
            ),
        ]

        return await self.workflow_engine.execute_workflow(
            "member_transfer", steps, context
        )

    # Step implementation methods (these would contain the actual business logic)
    async def _create_user_step(self, context: WorkflowContext) -> Any:
        """Create user account step."""
        # Implementation would call auth_service.create_user()
        logger.debug("Creating user account")
        return {"user_id": context.user_id}

    async def _delete_user_compensation(
        self, context: WorkflowContext, result: Any
    ) -> None:
        """Compensation for user creation."""
        # Implementation would call auth_service.delete_user()
        logger.debug("Compensating user creation")

    async def _create_member_step(self, context: WorkflowContext) -> Any:
        """Create member profile step."""
        # Implementation would call member_service.create_member()
        logger.debug("Creating member profile")
        return {"member_id": 123}

    async def _delete_member_compensation(
        self, context: WorkflowContext, result: Any
    ) -> None:
        """Compensation for member creation."""
        # Implementation would call member_service.delete_member()
        logger.debug("Compensating member creation")

    async def _assign_church_step(self, context: WorkflowContext) -> Any:
        """Assign member to church step."""
        # Implementation would call church_service.assign_member()
        logger.debug("Assigning member to church")
        return {"assignment_id": 456}

    async def _unassign_church_compensation(
        self, context: WorkflowContext, result: Any
    ) -> None:
        """Compensation for church assignment."""
        # Implementation would call church_service.unassign_member()
        logger.debug("Compensating church assignment")

    async def _send_welcome_email_step(self, context: WorkflowContext) -> Any:
        """Send welcome email step."""
        # Implementation would call email service
        logger.debug("Sending welcome email")
        return {"email_sent": True}

    async def _log_onboarding_activity_step(self, context: WorkflowContext) -> Any:
        """Log onboarding activity step."""
        # Implementation would call activity service
        logger.debug("Logging onboarding activity")
        return {"activity_logged": True}

    async def _validate_transfer_step(self, context: WorkflowContext) -> Any:
        """Validate member transfer eligibility."""
        logger.debug("Validating transfer eligibility")
        return {"transfer_valid": True}

    async def _update_member_church_step(self, context: WorkflowContext) -> Any:
        """Update member church assignment."""
        logger.debug("Updating member church assignment")
        return {"updated": True}

    async def _revert_member_church_compensation(
        self, context: WorkflowContext, result: Any
    ) -> None:
        """Revert member church assignment."""
        logger.debug("Reverting member church assignment")

    async def _transfer_records_step(self, context: WorkflowContext) -> Any:
        """Transfer related member records."""
        logger.debug("Transferring member records")
        return {"records_transferred": True}

    async def _revert_transfer_records_compensation(
        self, context: WorkflowContext, result: Any
    ) -> None:
        """Revert record transfer."""
        logger.debug("Reverting record transfer")

    async def _notify_churches_step(self, context: WorkflowContext) -> Any:
        """Notify churches about transfer."""
        logger.debug("Notifying churches about transfer")
        return {"notifications_sent": True}

    async def _log_transfer_activity_step(self, context: WorkflowContext) -> Any:
        """Log transfer activity."""
        logger.debug("Logging transfer activity")
        return {"activity_logged": True}
