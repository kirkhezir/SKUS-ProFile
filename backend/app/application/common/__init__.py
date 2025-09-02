"""
Common application layer components.

This module provides cross-cutting concerns, transaction management,
and service orchestration for the application layer.
"""

from .cross_cutting_concerns import (  # Error classes; Error handling; Performance monitoring; Audit logging; Security
    ApplicationError,
    AuditLogger,
    BusinessRuleViolationError,
    ErrorHandler,
    IErrorHandler,
    NotFoundError,
    PerformanceMonitor,
    SecurityContext,
    UnauthorizedError,
    ValidationError,
    audit_user_action,
    error_handler,
    require_permission,
)
from .service_orchestration import (  # Workflow components; Service orchestration
    IWorkflowEngine,
    ServiceOrchestrator,
    WorkflowContext,
    WorkflowEngine,
    WorkflowStep,
    WorkflowStepStatus,
)
from .transaction_manager import (
    ITransactionManager,
    TransactionManager,
    UnitOfWork,
    transactional,
)

__all__ = [
    # Error handling
    "ApplicationError",
    "ValidationError",
    "BusinessRuleViolationError",
    "UnauthorizedError",
    "NotFoundError",
    "IErrorHandler",
    "ErrorHandler",
    "error_handler",
    # Performance monitoring
    "PerformanceMonitor",
    # Audit logging
    "AuditLogger",
    "audit_user_action",
    # Security
    "SecurityContext",
    "require_permission",
    # Transaction management
    "ITransactionManager",
    "TransactionManager",
    "transactional",
    "UnitOfWork",
    # Service orchestration
    "WorkflowStepStatus",
    "WorkflowStep",
    "WorkflowContext",
    "IWorkflowEngine",
    "WorkflowEngine",
    "ServiceOrchestrator",
]
