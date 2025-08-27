"""
Login use case implementation.
Handles user authentication and token generation.
"""

from typing import Optional
from datetime import datetime

from ....domain.entities.user import User
from ....domain.repositories.interfaces import IUserRepository
from ....domain.services.business_services import IAuthenticationService
from ...dtos.auth_dtos import LoginRequest, LoginResponse


class LoginUseCase:
    """
    Use case for user login authentication.

    Coordinates user validation, authentication, and token generation.
    """

    def __init__(
        self, user_repository: IUserRepository, auth_service: IAuthenticationService
    ):
        self.user_repository = user_repository
        self.auth_service = auth_service

    async def execute(self, request: LoginRequest) -> LoginResponse:
        """
        Execute the login use case.

        Args:
            request: Login request with credentials

        Returns:
            Login response with tokens and user info

        Raises:
            ValueError: If credentials are invalid
            Exception: If user is inactive or other issues
        """
        # Authenticate user
        user = await self.auth_service.authenticate_user(
            request.username, request.password
        )

        if not user:
            raise ValueError("Invalid username or password")

        # Check if user is active
        if not user.is_active:
            raise ValueError("User account is deactivated")

        # Update last login
        user.update_last_login()
        await self.user_repository.update(user)

        # Generate tokens
        access_token = await self.auth_service.create_access_token(user)
        # For now, we'll use the same token as refresh (will be implemented in infrastructure)
        refresh_token = access_token

        # Get user permissions
        permissions = await self._get_user_permissions(user)

        return LoginResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="Bearer",
            expires_in=3600,  # 1 hour
            user_id=user.id,
            username=user.username,
            role=user.role.value,
            church_id=user.church_id,
            permissions=permissions,
        )

    async def _get_user_permissions(self, user: User) -> list[str]:
        """
        Get user permissions based on role.

        Args:
            user: User entity

        Returns:
            List of permission strings
        """
        # Get all possible permissions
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

        # Filter permissions based on user role
        user_permissions = []
        for permission in all_permissions:
            if user.has_permission(permission):
                user_permissions.append(permission)

        return user_permissions
