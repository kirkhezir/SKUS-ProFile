"""
JWT authentication service implementation.
Provides JWT token creation, validation, and management.
"""

import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from jose import JWTError, jwt
from passlib.context import CryptContext

from ...config import get_settings
from ...domain.entities.user import User
from ...domain.services.business_services import IAuthenticationService

logger = logging.getLogger(__name__)


class JWTAuthenticationService(IAuthenticationService):
    """
    JWT-based authentication service implementation.

    Provides user authentication using JSON Web Tokens.
    """

    def __init__(self):
        self.settings = get_settings()
        self.pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        self.algorithm = "HS256"

    def hash_password(self, password: str) -> str:
        """Hash a password using bcrypt."""
        return self.pwd_context.hash(password)

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """Verify a password against its hash."""
        return self.pwd_context.verify(plain_password, hashed_password)

    def create_access_token(
        self,
        user_id: int,
        email: str,
        permissions: List[str] = None,
        church_id: Optional[int] = None,
        expires_delta: Optional[timedelta] = None,
    ) -> str:
        """
        Create JWT access token.

        Args:
            user_id: User ID
            email: User email
            permissions: User permissions
            church_id: User's church ID
            expires_delta: Token expiration time

        Returns:
            JWT token string
        """
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(
                minutes=self.settings.access_token_expire_minutes
            )

        to_encode = {
            "sub": str(user_id),
            "email": email,
            "permissions": permissions or [],
            "church_id": church_id,
            "exp": expire,
            "iat": datetime.utcnow(),
            "type": "access",
        }

        encoded_jwt = jwt.encode(
            to_encode, self.settings.secret_key, algorithm=self.algorithm
        )

        return encoded_jwt

    def create_refresh_token(
        self, user_id: int, expires_delta: Optional[timedelta] = None
    ) -> str:
        """
        Create JWT refresh token.

        Args:
            user_id: User ID
            expires_delta: Token expiration time

        Returns:
            JWT refresh token string
        """
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(
                days=self.settings.refresh_token_expire_days
            )

        to_encode = {
            "sub": str(user_id),
            "exp": expire,
            "iat": datetime.utcnow(),
            "type": "refresh",
        }

        encoded_jwt = jwt.encode(
            to_encode, self.settings.secret_key, algorithm=self.algorithm
        )

        return encoded_jwt

    def verify_token(self, token: str) -> Optional[Dict[str, Any]]:
        """
        Verify and decode JWT token.

        Args:
            token: JWT token string

        Returns:
            Token payload or None if invalid
        """
        try:
            payload = jwt.decode(
                token, self.settings.secret_key, algorithms=[self.algorithm]
            )

            # Check if token is expired
            exp = payload.get("exp")
            if exp and datetime.fromtimestamp(exp) < datetime.utcnow():
                logger.warning("Token has expired")
                return None

            return payload

        except JWTError as e:
            logger.warning(f"Token verification failed: {e}")
            return None

    def extract_user_id(self, token: str) -> Optional[int]:
        """
        Extract user ID from JWT token.

        Args:
            token: JWT token string

        Returns:
            User ID or None if invalid
        """
        payload = self.verify_token(token)
        if payload:
            try:
                return int(payload.get("sub"))
            except (ValueError, TypeError):
                return None
        return None

    def extract_permissions(self, token: str) -> List[str]:
        """
        Extract permissions from JWT token.

        Args:
            token: JWT token string

        Returns:
            List of permissions
        """
        payload = self.verify_token(token)
        if payload:
            return payload.get("permissions", [])
        return []

    def extract_church_id(self, token: str) -> Optional[int]:
        """
        Extract church ID from JWT token.

        Args:
            token: JWT token string

        Returns:
            Church ID or None if not present
        """
        payload = self.verify_token(token)
        if payload:
            church_id = payload.get("church_id")
            return int(church_id) if church_id else None
        return None

    def is_token_expired(self, token: str) -> bool:
        """
        Check if token is expired.

        Args:
            token: JWT token string

        Returns:
            True if expired, False otherwise
        """
        payload = self.verify_token(token)
        if not payload:
            return True

        exp = payload.get("exp")
        if exp and datetime.fromtimestamp(exp) < datetime.utcnow():
            return True

        return False

    def get_token_type(self, token: str) -> Optional[str]:
        """
        Get token type (access or refresh).

        Args:
            token: JWT token string

        Returns:
            Token type or None if invalid
        """
        payload = self.verify_token(token)
        if payload:
            return payload.get("type")
        return None

    async def authenticate_user(self, email: str, password: str) -> Optional[User]:
        """
        Authenticate user with email and password.

        This method should be implemented to work with the user repository.
        For now, it's a placeholder that would need to be integrated with
        the actual user repository.

        Args:
            email: User email
            password: Plain text password

        Returns:
            User entity if authentication successful, None otherwise
        """
        # This would typically be implemented in a higher-level service
        # that has access to the user repository
        raise NotImplementedError(
            "authenticate_user should be implemented in a higher-level service"
        )

    def generate_password_reset_token(self, user_id: int) -> str:
        """
        Generate password reset token.

        Args:
            user_id: User ID

        Returns:
            Password reset token
        """
        expire = datetime.utcnow() + timedelta(
            hours=self.settings.password_reset_token_expire_hours
        )

        to_encode = {
            "sub": str(user_id),
            "exp": expire,
            "iat": datetime.utcnow(),
            "type": "password_reset",
        }

        encoded_jwt = jwt.encode(
            to_encode, self.settings.secret_key, algorithm=self.algorithm
        )

        return encoded_jwt

    def verify_password_reset_token(self, token: str) -> Optional[int]:
        """
        Verify password reset token and extract user ID.

        Args:
            token: Password reset token

        Returns:
            User ID if token is valid, None otherwise
        """
        payload = self.verify_token(token)
        if payload and payload.get("type") == "password_reset":
            try:
                return int(payload.get("sub"))
            except (ValueError, TypeError):
                return None
        return None

    def generate_email_verification_token(self, user_id: int, email: str) -> str:
        """
        Generate email verification token.

        Args:
            user_id: User ID
            email: Email to verify

        Returns:
            Email verification token
        """
        expire = datetime.utcnow() + timedelta(
            hours=self.settings.email_verification_token_expire_hours
        )

        to_encode = {
            "sub": str(user_id),
            "email": email,
            "exp": expire,
            "iat": datetime.utcnow(),
            "type": "email_verification",
        }

        encoded_jwt = jwt.encode(
            to_encode, self.settings.secret_key, algorithm=self.algorithm
        )

        return encoded_jwt

    def verify_email_verification_token(self, token: str) -> Optional[Dict[str, Any]]:
        """
        Verify email verification token.

        Args:
            token: Email verification token

        Returns:
            Dictionary with user_id and email if valid, None otherwise
        """
        payload = self.verify_token(token)
        if payload and payload.get("type") == "email_verification":
            try:
                return {
                    "user_id": int(payload.get("sub")),
                    "email": payload.get("email"),
                }
            except (ValueError, TypeError):
                return None
        return None


class PasswordHashingService:
    """
    Password hashing service.

    Provides secure password hashing and verification.
    """

    def __init__(self):
        self.pwd_context = CryptContext(
            schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=12
        )

    def hash_password(self, password: str) -> str:
        """
        Hash a password.

        Args:
            password: Plain text password

        Returns:
            Hashed password
        """
        return self.pwd_context.hash(password)

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """
        Verify a password against its hash.

        Args:
            plain_password: Plain text password
            hashed_password: Hashed password

        Returns:
            True if password is correct, False otherwise
        """
        return self.pwd_context.verify(plain_password, hashed_password)

    def password_needs_rehash(self, hashed_password: str) -> bool:
        """
        Check if password needs to be rehashed.

        Args:
            hashed_password: Existing hashed password

        Returns:
            True if password should be rehashed
        """
        return self.pwd_context.needs_update(hashed_password)


class PermissionService:
    """
    Permission management service.

    Handles role-based access control and permission checking.
    """

    def __init__(self):
        self.role_permissions = {
            "super_admin": [
                "church.create",
                "church.read",
                "church.update",
                "church.delete",
                "member.create",
                "member.read",
                "member.update",
                "member.delete",
                "event.create",
                "event.read",
                "event.update",
                "event.delete",
                "user.create",
                "user.read",
                "user.update",
                "user.delete",
                "role.create",
                "role.read",
                "role.update",
                "role.delete",
                "analytics.read",
                "system.manage",
            ],
            "church_admin": [
                "church.read",
                "church.update",
                "member.create",
                "member.read",
                "member.update",
                "member.delete",
                "event.create",
                "event.read",
                "event.update",
                "event.delete",
                "user.create",
                "user.read",
                "user.update",
                "analytics.read",
            ],
            "pastor": [
                "church.read",
                "member.create",
                "member.read",
                "member.update",
                "event.create",
                "event.read",
                "event.update",
                "event.delete",
                "analytics.read",
            ],
            "leader": [
                "member.read",
                "member.update",
                "event.create",
                "event.read",
                "event.update",
                "analytics.read",
            ],
            "member": ["member.read", "event.read"],
        }

    def get_role_permissions(self, role: str) -> List[str]:
        """
        Get permissions for a specific role.

        Args:
            role: Role name

        Returns:
            List of permissions
        """
        return self.role_permissions.get(role, [])

    def has_permission(
        self, user_permissions: List[str], required_permission: str
    ) -> bool:
        """
        Check if user has required permission.

        Args:
            user_permissions: User's permissions
            required_permission: Required permission

        Returns:
            True if user has permission
        """
        return required_permission in user_permissions

    def has_any_permission(
        self, user_permissions: List[str], required_permissions: List[str]
    ) -> bool:
        """
        Check if user has any of the required permissions.

        Args:
            user_permissions: User's permissions
            required_permissions: List of required permissions

        Returns:
            True if user has any of the permissions
        """
        return any(perm in user_permissions for perm in required_permissions)

    def has_all_permissions(
        self, user_permissions: List[str], required_permissions: List[str]
    ) -> bool:
        """
        Check if user has all required permissions.

        Args:
            user_permissions: User's permissions
            required_permissions: List of required permissions

        Returns:
            True if user has all permissions
        """
        return all(perm in user_permissions for perm in required_permissions)

    def can_access_church(
        self, user_church_id: Optional[int], target_church_id: int
    ) -> bool:
        """
        Check if user can access a specific church.

        Args:
            user_church_id: User's church ID
            target_church_id: Target church ID

        Returns:
            True if user can access the church
        """
        # Super admins can access any church (would have no church_id restriction)
        if user_church_id is None:
            return True

        # Users can access their own church
        return user_church_id == target_church_id
