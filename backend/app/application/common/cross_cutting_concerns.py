"""
Cross-cutting concerns handling for application layer.
Provides logging, error handling, validation, and security concerns.
"""

import logging
import time
from abc import ABC, abstractmethod
from functools import wraps
from typing import Any, Callable, Dict, List, Optional, TypeVar
from datetime import datetime
import traceback

logger = logging.getLogger(__name__)

T = TypeVar("T")


class ApplicationError(Exception):
    """Base application error class."""

    def __init__(
        self, message: str, error_code: str = None, details: Dict[str, Any] = None
    ):
        super().__init__(message)
        self.message = message
        self.error_code = error_code or self.__class__.__name__
        self.details = details or {}
        self.timestamp = datetime.utcnow()


class ValidationError(ApplicationError):
    """Validation error with field-specific details."""

    def __init__(self, message: str, field_errors: Dict[str, List[str]] = None):
        super().__init__(message, "VALIDATION_ERROR")
        self.field_errors = field_errors or {}


class BusinessRuleViolationError(ApplicationError):
    """Business rule violation error."""

    def __init__(self, message: str, rule_name: str = None):
        super().__init__(message, "BUSINESS_RULE_VIOLATION")
        self.rule_name = rule_name


class UnauthorizedError(ApplicationError):
    """Unauthorized access error."""

    def __init__(self, message: str = "Unauthorized access"):
        super().__init__(message, "UNAUTHORIZED")


class NotFoundError(ApplicationError):
    """Resource not found error."""

    def __init__(
        self, message: str, resource_type: str = None, resource_id: Any = None
    ):
        super().__init__(message, "NOT_FOUND")
        self.resource_type = resource_type
        self.resource_id = resource_id


class IErrorHandler(ABC):
    """Interface for error handling."""

    @abstractmethod
    async def handle_error(
        self, error: Exception, context: Dict[str, Any] = None
    ) -> None:
        """Handle application errors."""
        pass


class ErrorHandler(IErrorHandler):
    """
    Application error handler.

    Provides centralized error handling, logging, and monitoring.
    """

    def __init__(self, logger_name: str = __name__):
        self.logger = logging.getLogger(logger_name)

    async def handle_error(
        self, error: Exception, context: Dict[str, Any] = None
    ) -> None:
        """
        Handle application errors with appropriate logging and monitoring.

        Args:
            error: The exception that occurred
            context: Additional context information
        """
        context = context or {}

        error_info = {
            "error_type": type(error).__name__,
            "error_message": str(error),
            "timestamp": datetime.utcnow().isoformat(),
            "context": context,
        }

        if isinstance(error, ApplicationError):
            error_info.update(
                {"error_code": error.error_code, "details": error.details}
            )

            if isinstance(error, ValidationError):
                error_info["field_errors"] = error.field_errors
                self.logger.warning(f"Validation error: {error_info}")
            elif isinstance(error, BusinessRuleViolationError):
                error_info["rule_name"] = error.rule_name
                self.logger.warning(f"Business rule violation: {error_info}")
            elif isinstance(error, UnauthorizedError):
                self.logger.warning(f"Unauthorized access: {error_info}")
            elif isinstance(error, NotFoundError):
                error_info.update(
                    {
                        "resource_type": error.resource_type,
                        "resource_id": error.resource_id,
                    }
                )
                self.logger.info(f"Resource not found: {error_info}")
            else:
                self.logger.error(f"Application error: {error_info}")
        else:
            # Unexpected system error
            error_info["traceback"] = traceback.format_exc()
            self.logger.error(f"System error: {error_info}")


def error_handler(handler: IErrorHandler = None):
    """
    Decorator for automatic error handling.

    Catches and handles exceptions using the provided error handler.
    """
    if handler is None:
        handler = ErrorHandler()

    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        @wraps(func)
        async def wrapper(*args, **kwargs) -> T:
            try:
                return await func(*args, **kwargs)
            except Exception as e:
                context = {
                    "function": func.__name__,
                    "args": str(args)[:200],  # Truncate for logging
                    "kwargs": str(kwargs)[:200],
                }
                await handler.handle_error(e, context)
                raise

        return wrapper

    return decorator


class PerformanceMonitor:
    """
    Performance monitoring for application operations.

    Tracks execution time and logs performance metrics.
    """

    def __init__(self, logger_name: str = __name__):
        self.logger = logging.getLogger(logger_name)

    def monitor_performance(
        self, operation_name: str = None, log_threshold: float = 1.0
    ):
        """
        Decorator for performance monitoring.

        Args:
            operation_name: Name of the operation being monitored
            log_threshold: Threshold in seconds for logging slow operations
        """

        def decorator(func: Callable[..., T]) -> Callable[..., T]:
            @wraps(func)
            async def wrapper(*args, **kwargs) -> T:
                start_time = time.time()
                op_name = operation_name or f"{func.__module__}.{func.__name__}"

                try:
                    result = await func(*args, **kwargs)
                    execution_time = time.time() - start_time

                    if execution_time > log_threshold:
                        self.logger.warning(
                            f"Slow operation detected: {op_name} took {execution_time:.2f}s"
                        )
                    else:
                        self.logger.debug(
                            f"Operation completed: {op_name} took {execution_time:.2f}s"
                        )

                    return result

                except Exception as e:
                    execution_time = time.time() - start_time
                    self.logger.error(
                        f"Operation failed: {op_name} failed after {execution_time:.2f}s - {str(e)}"
                    )
                    raise

            return wrapper

        return decorator


class AuditLogger:
    """
    Audit logging for tracking important business operations.
    """

    def __init__(self, logger_name: str = "audit"):
        self.logger = logging.getLogger(logger_name)

    async def log_user_action(
        self,
        user_id: int,
        action: str,
        resource_type: str,
        resource_id: Any = None,
        details: Dict[str, Any] = None,
    ) -> None:
        """
        Log user actions for audit trail.

        Args:
            user_id: ID of the user performing the action
            action: Action being performed (CREATE, UPDATE, DELETE, etc.)
            resource_type: Type of resource being acted upon
            resource_id: ID of the specific resource
            details: Additional details about the action
        """
        audit_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "user_id": user_id,
            "action": action,
            "resource_type": resource_type,
            "resource_id": resource_id,
            "details": details or {},
        }

        self.logger.info(f"User action: {audit_entry}")

    async def log_system_event(
        self, event_type: str, description: str, details: Dict[str, Any] = None
    ) -> None:
        """
        Log system events for monitoring.

        Args:
            event_type: Type of system event
            description: Description of the event
            details: Additional event details
        """
        system_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "event_type": event_type,
            "description": description,
            "details": details or {},
        }

        self.logger.info(f"System event: {system_entry}")


def audit_user_action(
    action: str, resource_type: str, audit_logger: AuditLogger = None
):
    """
    Decorator for automatic user action auditing.

    Args:
        action: Action being performed
        resource_type: Type of resource being acted upon
        audit_logger: Audit logger instance
    """
    if audit_logger is None:
        audit_logger = AuditLogger()

    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        @wraps(func)
        async def wrapper(*args, **kwargs) -> T:
            # Extract user_id from args or kwargs
            user_id = kwargs.get("user_id") or kwargs.get("created_by")
            if not user_id and args:
                # Try to find user_id in the first few arguments
                for arg in args[:3]:
                    if hasattr(arg, "user_id"):
                        user_id = arg.user_id
                        break

            result = await func(*args, **kwargs)

            # Extract resource_id from result if possible
            resource_id = None
            if hasattr(result, "id"):
                resource_id = result.id
            elif hasattr(result, "data") and hasattr(result.data, "id"):
                resource_id = result.data.id

            await audit_logger.log_user_action(
                user_id=user_id,
                action=action,
                resource_type=resource_type,
                resource_id=resource_id,
                details={"function": func.__name__},
            )

            return result

        return wrapper

    return decorator


class SecurityContext:
    """
    Security context for tracking current user and permissions.
    """

    def __init__(self):
        self._current_user = None
        self._current_permissions = set()
        self._current_church_id = None

    def set_current_user(
        self, user_id: int, permissions: List[str] = None, church_id: int = None
    ):
        """Set the current user context."""
        self._current_user = user_id
        self._current_permissions = set(permissions or [])
        self._current_church_id = church_id

    def get_current_user(self) -> Optional[int]:
        """Get the current user ID."""
        return self._current_user

    def get_current_permissions(self) -> set:
        """Get current user permissions."""
        return self._current_permissions.copy()

    def get_current_church_id(self) -> Optional[int]:
        """Get current user's church ID."""
        return self._current_church_id

    def has_permission(self, permission: str) -> bool:
        """Check if current user has a specific permission."""
        return permission in self._current_permissions

    def clear_context(self):
        """Clear the security context."""
        self._current_user = None
        self._current_permissions.clear()
        self._current_church_id = None


def require_permission(permission: str, security_context: SecurityContext = None):
    """
    Decorator for permission-based access control.

    Args:
        permission: Required permission
        security_context: Security context instance
    """
    if security_context is None:
        security_context = SecurityContext()

    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        @wraps(func)
        async def wrapper(*args, **kwargs) -> T:
            if not security_context.has_permission(permission):
                raise UnauthorizedError(f"Permission required: {permission}")
            return await func(*args, **kwargs)

        return wrapper

    return decorator
