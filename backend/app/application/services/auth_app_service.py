"""
Authentication application service.
Coordinates authentication-related use cases and operations.
"""

from typing import Optional

from ...domain.repositories.interfaces import IChurchRepository, IUserRepository
from ...domain.services.business_services import IAuthenticationService, IEmailService
from ..common import (
    AuditLogger,
    IErrorHandler,
    ITransactionManager,
    PerformanceMonitor,
    audit_user_action,
    error_handler,
    transactional,
)
from ..dtos.auth_dtos import (
    ChangePasswordRequest,
    ChangePasswordResponse,
    LoginRequest,
    LoginResponse,
    PasswordResetRequest,
    PasswordResetResponse,
    RegisterRequest,
    RegisterResponse,
    UpdateProfileRequest,
    UpdateProfileResponse,
    UserProfileResponse,
)
from ..use_cases.auth.login_use_case import LoginUseCase
from ..use_cases.auth.register_use_case import RegisterUseCase


class AuthApplicationService:
    """
    Authentication application service.

    Provides high-level authentication operations by coordinating
    use cases and handling cross-cutting concerns.
    """

    def __init__(
        self,
        user_repository: IUserRepository,
        church_repository: IChurchRepository,
        auth_service: IAuthenticationService,
        email_service: IEmailService,
        transaction_manager: ITransactionManager,
        error_handler: IErrorHandler = None,
        audit_logger: AuditLogger = None,
        performance_monitor: PerformanceMonitor = None,
    ):
        self.user_repository = user_repository
        self.church_repository = church_repository
        self.auth_service = auth_service
        self.email_service = email_service
        self.transaction_manager = transaction_manager
        self.error_handler = error_handler or IErrorHandler()
        self.audit_logger = audit_logger or AuditLogger()
        self.performance_monitor = performance_monitor or PerformanceMonitor()

        # Initialize use cases
        self.login_use_case = LoginUseCase(user_repository, auth_service)
        self.register_use_case = RegisterUseCase(
            user_repository, church_repository, auth_service, email_service
        )

    @transactional
    @error_handler()
    @audit_user_action("LOGIN", "User")
    async def login(self, request: LoginRequest) -> LoginResponse:
        """
        Authenticate user and return tokens.

        Args:
            request: Login request with credentials

        Returns:
            Login response with tokens and user info
        """
        return await self.login_use_case.execute(request)

    async def register(self, request: RegisterRequest) -> RegisterResponse:
        """
        Register a new user account.

        Args:
            request: Registration request with user details

        Returns:
            Registration response with user info
        """
        return await self.register_use_case.execute(request)

    async def request_password_reset(
        self, request: PasswordResetRequest
    ) -> PasswordResetResponse:
        """
        Initiate password reset process.

        Args:
            request: Password reset request with email

        Returns:
            Password reset response
        """
        # Find user by email
        user = await self.user_repository.get_by_email(request.email)
        if not user:
            # Don't reveal if email exists or not for security
            return PasswordResetResponse(
                message="If the email exists, a password reset link has been sent."
            )

        # Generate reset token (simplified for now)
        import uuid

        reset_token = str(uuid.uuid4())

        # Set reset token with expiration (24 hours)
        from datetime import datetime, timedelta

        expires = datetime.utcnow() + timedelta(hours=24)
        user.set_password_reset_token(reset_token, expires)

        # Save user with reset token
        await self.user_repository.update(user)

        # Send password reset email
        try:
            await self.email_service.send_password_reset_email(user, reset_token)
        except Exception as e:
            # Log error but don't fail the request
            print(f"Failed to send password reset email: {e}")

        return PasswordResetResponse(
            message="If the email exists, a password reset link has been sent.",
            reset_token=reset_token,  # Only for testing, remove in production
        )

    async def change_password(
        self, user_id: int, request: ChangePasswordRequest
    ) -> ChangePasswordResponse:
        """
        Change user password.

        Args:
            user_id: ID of user changing password
            request: Change password request

        Returns:
            Change password response
        """
        # Get user
        user = await self.user_repository.get_by_id(user_id)
        if not user:
            raise ValueError("User not found")

        # Verify current password
        is_valid = await self.auth_service.verify_password(
            request.current_password, user.password_hash
        )
        if not is_valid:
            raise ValueError("Current password is incorrect")

        # Hash new password
        new_password_hash = await self.auth_service.hash_password(request.new_password)

        # Update user password
        user.password_hash = new_password_hash
        user.password_reset_token = None  # Clear any existing reset token
        user.password_reset_expires = None

        await self.user_repository.update(user)

        return ChangePasswordResponse(
            message="Password changed successfully", user_id=user.id
        )

    async def get_user_profile(self, user_id: int) -> UserProfileResponse:
        """
        Get user profile information.

        Args:
            user_id: ID of user

        Returns:
            User profile response
        """
        user = await self.user_repository.get_by_id(user_id)
        if not user:
            raise ValueError("User not found")

        # Get church name if user belongs to a church
        church_name = None
        if user.church_id:
            church = await self.church_repository.get_by_id(user.church_id)
            if church:
                church_name = church.name

        # Get user permissions
        all_permissions = [
            "members.read",
            "members.write",
            "members.delete",
            "events.read",
            "events.write",
            "events.delete",
            "churches.read",
            "churches.write",
            "churches.delete",
            "analytics.read",
            "users.read",
            "users.write",
            "users.delete",
        ]

        user_permissions = []
        for permission in all_permissions:
            if user.has_permission(permission):
                user_permissions.append(permission)

        return UserProfileResponse(
            user_id=user.id,
            username=user.username,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            full_name=user.full_name,
            role=user.role.value,
            church_id=user.church_id,
            church_name=church_name,
            is_active=user.is_active,
            last_login=user.last_login,
            created_at=user.created_at,
            permissions=user_permissions,
        )

    async def update_profile(
        self, user_id: int, request: UpdateProfileRequest
    ) -> UpdateProfileResponse:
        """
        Update user profile information.

        Args:
            user_id: ID of user
            request: Update profile request

        Returns:
            Update profile response
        """
        user = await self.user_repository.get_by_id(user_id)
        if not user:
            raise ValueError("User not found")

        # Check if email is being changed and if it already exists
        if request.email and request.email != user.email:
            existing_user = await self.user_repository.get_by_email(request.email)
            if existing_user:
                raise ValueError("Email already exists")

        # Update fields
        if request.first_name:
            user.first_name = request.first_name
        if request.last_name:
            user.last_name = request.last_name
        if request.email:
            user.email = request.email

        # Save updated user
        updated_user = await self.user_repository.update(user)

        # Get updated profile
        profile = await self.get_user_profile(updated_user.id)

        return UpdateProfileResponse(
            message="Profile updated successfully", user=profile
        )
