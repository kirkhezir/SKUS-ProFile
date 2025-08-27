"""
Dependency injection container for MemberHub application.
Manages the creation and lifecycle of application dependencies.
"""

from typing import Generator, Optional
from sqlalchemy.orm import Session
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt

from app.config import settings
from app.infrastructure.database.database import SessionLocal
from app.infrastructure.security.jwt_handler import JWTHandler
from app.domain.entities.user import User
from app.infrastructure.database.repositories.sqlalchemy_user_repository import (
    SQLAlchemyUserRepository,
)
from app.application.services.auth_service import AuthService


# Security scheme for JWT tokens
security = HTTPBearer()

# JWT handler instance
jwt_handler = JWTHandler()


def get_db() -> Generator[Session, None, None]:
    """
    Database dependency.
    Creates a database session for each request and closes it after use.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_user_repository(db: Session = Depends(get_db)) -> SQLAlchemyUserRepository:
    """Get user repository instance."""
    return SQLAlchemyUserRepository(db)


def get_auth_service(
    user_repository: SQLAlchemyUserRepository = Depends(get_user_repository),
) -> AuthService:
    """Get authentication service instance."""
    return AuthService(user_repository, jwt_handler)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    auth_service: AuthService = Depends(get_auth_service),
) -> User:
    """
    Get current authenticated user from JWT token.

    Args:
        credentials: HTTP Bearer token credentials
        auth_service: Authentication service instance

    Returns:
        Current authenticated user

    Raises:
        HTTPException: If token is invalid or user not found
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        # Decode JWT token
        payload = jwt.decode(
            credentials.credentials,
            settings.secret_key,
            algorithms=[settings.algorithm],
        )
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    # Get user from database
    user = await auth_service.get_user_by_username(username)
    if user is None:
        raise credentials_exception

    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """
    Get current active user.

    Args:
        current_user: Current authenticated user

    Returns:
        Current active user

    Raises:
        HTTPException: If user is inactive
    """
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user"
        )
    return current_user


def require_permission(permission: str):
    """
    Dependency factory for permission-based access control.

    Args:
        permission: Required permission string

    Returns:
        Dependency function that checks for permission
    """

    async def permission_checker(
        current_user: User = Depends(get_current_active_user),
    ) -> User:
        """Check if current user has required permission."""
        if not current_user.has_permission(permission):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission '{permission}' required",
            )
        return current_user

    return permission_checker


def require_role(required_role: str):
    """
    Dependency factory for role-based access control.

    Args:
        required_role: Required user role

    Returns:
        Dependency function that checks for role
    """

    async def role_checker(
        current_user: User = Depends(get_current_active_user),
    ) -> User:
        """Check if current user has required role."""
        if current_user.role != required_role and current_user.role != "SUPER_ADMIN":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{required_role}' or 'SUPER_ADMIN' required",
            )
        return current_user

    return role_checker


def require_church_access(church_id: Optional[int] = None):
    """
    Dependency factory for church-based access control.

    Args:
        church_id: Church ID to check access for

    Returns:
        Dependency function that checks church access
    """

    async def church_access_checker(
        current_user: User = Depends(get_current_active_user),
    ) -> User:
        """Check if current user has access to specified church."""
        # Super admin has access to all churches
        if current_user.role == "SUPER_ADMIN":
            return current_user

        # Check if user belongs to the church
        if church_id and current_user.church_id != church_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied to this church",
            )

        return current_user

    return church_access_checker


class DependencyContainer:
    """
    Dependency injection container for organizing application dependencies.
    """

    @staticmethod
    def get_database_session() -> Generator[Session, None, None]:
        """Get database session dependency."""
        return get_db()

    @staticmethod
    def get_current_user_dependency():
        """Get current user dependency."""
        return get_current_user

    @staticmethod
    def get_current_active_user_dependency():
        """Get current active user dependency."""
        return get_current_active_user

    @staticmethod
    def get_permission_dependency(permission: str):
        """Get permission-based dependency."""
        return require_permission(permission)

    @staticmethod
    def get_role_dependency(role: str):
        """Get role-based dependency."""
        return require_role(role)

    @staticmethod
    def get_church_access_dependency(church_id: Optional[int] = None):
        """Get church access dependency."""
        return require_church_access(church_id)


# Global container instance
container = DependencyContainer()
