"""
SQLAlchemy User Repository implementation.
Provides user data access operations.
"""

from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.domain.entities.user import User
from app.domain.repositories.interfaces import IUserRepository
from app.infrastructure.database.models import UserModel


class SQLAlchemyUserRepository(IUserRepository):
    """
    SQLAlchemy implementation of user repository.
    """

    def __init__(self, session: Session):
        self.session = session

    def get_by_id(self, user_id: int) -> Optional[User]:
        """Get user by ID."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.id == user_id).first()
        )
        if user_model:
            return self._to_domain_entity(user_model)
        return None

    def get_by_username(self, username: str) -> Optional[User]:
        """Get user by username."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.username == username).first()
        )
        if user_model:
            return self._to_domain_entity(user_model)
        return None

    def get_by_email(self, email: str) -> Optional[User]:
        """Get user by email."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.email == email).first()
        )
        if user_model:
            return self._to_domain_entity(user_model)
        return None

    def create(self, user: User) -> User:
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

    def update(self, user_id: int, data: dict) -> Optional[User]:
        """Update an existing user."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.id == user_id).first()
        )
        if not user_model:
            return None

        for key, value in data.items():
            if hasattr(user_model, key):
                setattr(user_model, key, value)
        self.session.commit()
        self.session.refresh(user_model)

        return self._to_domain_entity(user_model)

    def delete(self, user_id: int) -> bool:
        """Delete a user."""
        user_model = (
            self.session.query(UserModel).filter(UserModel.id == user_id).first()
        )
        if user_model:
            self.session.delete(user_model)
            self.session.commit()
            return True
        return False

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
