"""
Authentication service wrapper for backward compatibility.
"""

from typing import Optional

from app.domain.entities.user import User
from app.infrastructure.database.repositories.sqlalchemy_user_repository import (
    SQLAlchemyUserRepository,
)
from app.infrastructure.security.jwt_handler import JWTHandler


class AuthService:
    """
    Simplified authentication service for dependency injection.
    """

    def __init__(
        self, user_repository: SQLAlchemyUserRepository, jwt_handler: JWTHandler
    ):
        self.user_repository = user_repository
        self.jwt_handler = jwt_handler

    async def get_user_by_username(self, username: str) -> Optional[User]:
        """Get user by username."""
        return await self.user_repository.get_by_username(username)

    async def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email."""
        return await self.user_repository.get_by_email(email)

    async def authenticate_user(self, username: str, password: str) -> Optional[User]:
        """Authenticate user with username and password."""
        user = await self.user_repository.get_by_username(username)
        if user and self.jwt_handler.verify_password(password, user.password_hash):
            return user
        return None
