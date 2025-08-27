"""
Common application layer components.

This module provides cross-cutting concerns, transaction management,
and service orchestration for the application layer.
"""

from .cross_cutting_concerns import (
    # Error classes
    ApplicationError,
    ValidationError,
    BusinessRuleViolationError,
    UnauthorizedError,
    NotFoundError,
    # Error handling
    IErrorHandler,
    ErrorHandler,
    error_handler,
    # Performance monitoring
    PerformanceMonitor,
    # Audit logging
    AuditLogger,
    audit_user_action,
    # Security
    SecurityContext,
    require_permission,
)

from .transaction_manager import (
    ITransactionManager,
    TransactionManager,
    transactional,
    UnitOfWork,
)

from .service_orchestration import (
    # Workflow components
    WorkflowStepStatus,
    WorkflowStep,
    WorkflowContext,
    IWorkflowEngine,
    WorkflowEngine,
    # Service orchestration
    ServiceOrchestrator,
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
