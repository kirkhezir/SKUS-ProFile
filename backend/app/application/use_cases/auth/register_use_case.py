"""
Register use case implementation.
Handles user registration and account creation.
"""

from typing import Optional
from datetime import datetime

from ....domain.entities.user import User, UserRole
from ....domain.repositories.interfaces import IUserRepository, IChurchRepository
from ....domain.services.business_services import IAuthenticationService, IEmailService
from ...dtos.auth_dtos import RegisterRequest, RegisterResponse


class RegisterUseCase:
    """
    Use case for user registration.

    Coordinates user creation, validation, and welcome email.
    """

    def __init__(
        self,
        user_repository: IUserRepository,
        church_repository: IChurchRepository,
        auth_service: IAuthenticationService,
        email_service: IEmailService,
    ):
        self.user_repository = user_repository
        self.church_repository = church_repository
        self.auth_service = auth_service
        self.email_service = email_service

    async def execute(self, request: RegisterRequest) -> RegisterResponse:
        """
        Execute the user registration use case.

        Args:
            request: Registration request with user details

        Returns:
            Registration response with user info

        Raises:
            ValueError: If validation fails or user already exists
            Exception: If church doesn't exist or other issues
        """
        # Check if username already exists
        existing_user = await self.user_repository.get_by_username(request.username)
        if existing_user:
            raise ValueError("Username already exists")

        # Check if email already exists
        existing_email = await self.user_repository.get_by_email(request.email)
        if existing_email:
            raise ValueError("Email already exists")

        # Validate church exists if provided
        if request.church_id:
            church = await self.church_repository.get_by_id(request.church_id)
            if not church:
                raise ValueError("Church not found")

        # Validate role
        try:
            user_role = UserRole(request.role)
        except ValueError:
            raise ValueError(f"Invalid role: {request.role}")

        # Check role restrictions
        if user_role != UserRole.SUPER_ADMIN and not request.church_id:
            raise ValueError("Non-super-admin users must belong to a church")

        # Hash password
        password_hash = await self.auth_service.hash_password(request.password)

        # Create user entity
        user = User(
            id=None,
            username=request.username,
            email=request.email,
            password_hash=password_hash,
            first_name=request.first_name,
            last_name=request.last_name,
            role=user_role,
            church_id=request.church_id,
            is_active=True,
            created_at=datetime.utcnow(),
        )

        # Save user
        created_user = await self.user_repository.create(user)

        # Send welcome email (don't fail registration if email fails)
        try:
            await self.email_service.send_welcome_email(created_user)
        except Exception as e:
            # Log the error but don't fail registration
            print(f"Failed to send welcome email: {e}")

        return RegisterResponse(
            user_id=created_user.id,
            username=created_user.username,
            email=created_user.email,
            full_name=created_user.full_name,
            role=created_user.role.value,
            church_id=created_user.church_id,
            created_at=created_user.created_at,
        )
