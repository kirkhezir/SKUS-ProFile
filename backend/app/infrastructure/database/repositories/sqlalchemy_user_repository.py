"""
SQLAlchemy User Repository implementation.
Provides user data access operations.
"""

from typing import List, Optional

from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.domain.entities.user import User
from app.domain.repositories.interfaces import IUserRepository
from app.infrastructure.database.models import UserModel


class SQLAlchemyUserRepository(IUserRepository):
    """
    SQLAlchemy implementation of user repository.
    """

    def __init__(self, session: Session):
        self.session = session

    async def get_by_id(self, user_id: int) -> Optional[User]:
        """Get user by ID."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.id == user_id).first()
        )
        if user_model:
            return self._to_domain_entity(user_model)
        return None

    async def get_by_username(self, username: str) -> Optional[User]:
        """Get user by username."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.username == username).first()
        )
        if user_model:
            return self._to_domain_entity(user_model)
        return None

    async def get_by_email(self, email: str) -> Optional[User]:
        """Get user by email."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.email == email).first()
        )
        if user_model:
            return self._to_domain_entity(user_model)
        return None

    async def create(self, user: User) -> User:
        """Create a new user."""
        user_model = UserModel(
            username=user.username,
            email=user.email,
            password_hash=user.password_hash,
            first_name=user.first_name,
            last_name=user.last_name,
            role=user.role,
            is_active=user.is_active,
            church_id=getattr(user, "church_id", None),
        )

        self.session.add(user_model)
        self.session.commit()
        self.session.refresh(user_model)

        return self._to_domain_entity(user_model)

    async def update(self, user: User) -> User:
        """Update an existing user."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.id == user.id).first()
        )
        if not user_model:
            raise ValueError(f"User with id {user.id} not found")

        user_model.username = user.username
        user_model.email = user.email
        user_model.password_hash = user.password_hash
        user_model.first_name = user.first_name
        user_model.last_name = user.last_name
        user_model.role = user.role
        user_model.is_active = user.is_active
        user_model.church_id = getattr(user, "church_id", None)

        self.session.commit()
        self.session.refresh(user_model)

        return self._to_domain_entity(user_model)

    async def delete(self, user_id: int) -> bool:
        """Delete a user."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.id == user_id).first()
        )
        if user_model:
            self.session.delete(user_model)
            self.session.commit()
            return True
        return False

    async def get_by_church(
        self, church_id: int, skip: int = 0, limit: int = 100
    ) -> List[User]:
        """Get users by church with pagination."""
        user_models = (
            self.session.query(UserModel)
            .filter(UserModel.church_id == church_id)
            .offset(skip)
            .limit(limit)
            .all()
        )
        return [self._to_domain_entity(user_model) for user_model in user_models]

    async def get_by_password_reset_token(self, token: str) -> Optional[User]:
        """Get user by password reset token."""
        user_model = (
            self.session.query(UserModel)
            .filter(UserModel.password_reset_token == token)
            .first()
        )
        if user_model:
            return self._to_domain_entity(user_model)
        return None

    def _to_domain_entity(self, user_model: UserModel) -> User:
        """Convert UserModel to User domain entity."""
        return User(
            id=user_model.id,
            username=user_model.username,
            email=user_model.email,
            password_hash=user_model.password_hash,
            first_name=user_model.first_name,
            last_name=user_model.last_name,
            role=user_model.role,
            church_id=user_model.church_id,
            is_active=user_model.is_active,
            last_login=user_model.last_login,
            created_at=user_model.created_at,
            updated_at=user_model.updated_at,
        )
