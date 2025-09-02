"""
User domain entity.
Represents a system user with authentication and authorization.
"""

from dataclasses import dataclass
from datetime import datetime
from enum import Enum
from typing import List, Optional


class UserRole(Enum):
    """User roles in the system."""

    SUPER_ADMIN = "SUPER_ADMIN"
    CHURCH_ADMIN = "CHURCH_ADMIN"
    PASTOR = "PASTOR"
    STAFF = "STAFF"


@dataclass
class User:
    """
    User domain entity.

    Represents a system user with authentication credentials
    and role-based permissions.
    """

    id: Optional[int]
    username: str
    email: str
    password_hash: str
    first_name: str
    last_name: str
    role: UserRole
    church_id: Optional[int] = None
    is_active: bool = True
    last_login: Optional[datetime] = None
    password_reset_token: Optional[str] = None
    password_reset_expires: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    def __post_init__(self):
        """Validate user data after initialization."""
        if not self.username or not self.username.strip():
            raise ValueError("Username is required")

        if not self.email or not self.email.strip():
            raise ValueError("Email is required")

        if not self.first_name or not self.first_name.strip():
            raise ValueError("First name is required")

        if not self.last_name or not self.last_name.strip():
            raise ValueError("Last name is required")

        # Validate email format (basic)
        if "@" not in self.email:
            raise ValueError("Invalid email format")

        # Check role constraints
        if self.role != UserRole.SUPER_ADMIN and not self.church_id:
            raise ValueError("Non-super-admin users must belong to a church")

        # Normalize fields
        self.username = self.username.strip().lower()
        self.email = self.email.strip().lower()
        self.first_name = self.first_name.strip()
        self.last_name = self.last_name.strip()

    @property
    def is_new(self) -> bool:
        """Check if this is a new user (not yet persisted)."""
        return self.id is None

    @property
    def full_name(self) -> str:
        """Get the user's full name."""
        return f"{self.first_name} {self.last_name}"

    @property
    def is_super_admin(self) -> bool:
        """Check if user is a super admin."""
        return self.role == UserRole.SUPER_ADMIN

    @property
    def is_church_admin(self) -> bool:
        """Check if user is a church admin."""
        return self.role == UserRole.CHURCH_ADMIN

    @property
    def is_pastor(self) -> bool:
        """Check if user is a pastor."""
        return self.role == UserRole.PASTOR

    @property
    def is_staff(self) -> bool:
        """Check if user is staff."""
        return self.role == UserRole.STAFF

    def activate(self) -> None:
        """Activate the user account."""
        self.is_active = True

    def deactivate(self) -> None:
        """Deactivate the user account."""
        self.is_active = False

    def update_last_login(self) -> None:
        """Update the last login timestamp."""
        self.last_login = datetime.utcnow()

    def set_password_reset_token(self, token: str, expires: datetime) -> None:
        """Set password reset token and expiration."""
        self.password_reset_token = token
        self.password_reset_expires = expires

    def clear_password_reset_token(self) -> None:
        """Clear password reset token."""
        self.password_reset_token = None
        self.password_reset_expires = None

    def is_password_reset_token_valid(self) -> bool:
        """Check if password reset token is valid (not expired)."""
        if not self.password_reset_token or not self.password_reset_expires:
            return False
        return datetime.utcnow() < self.password_reset_expires

    def has_permission(self, permission: str) -> bool:
        """
        Check if user has a specific permission.

        Args:
            permission: Permission string (e.g., 'members.read', 'events.write')

        Returns:
            True if user has permission, False otherwise
        """
        # Super admin has all permissions
        if self.is_super_admin:
            return True

        # Define role-based permissions
        role_permissions = {
            UserRole.CHURCH_ADMIN: [
                "members.read",
                "members.write",
                "members.delete",
                "events.read",
                "events.write",
                "events.delete",
                "churches.read",
                "churches.write",
                "analytics.read",
                "users.read",
                "users.write",
            ],
            UserRole.PASTOR: [
                "members.read",
                "members.write",
                "events.read",
                "events.write",
                "churches.read",
                "analytics.read",
            ],
            UserRole.STAFF: [
                "members.read",
                "events.read",
                "churches.read",
                "analytics.read",
            ],
        }

        return permission in role_permissions.get(self.role, [])

    def has_church_access(self, church_id: int) -> bool:
        """
        Check if user has access to a specific church.

        Args:
            church_id: Church ID to check access for

        Returns:
            True if user has access, False otherwise
        """
        # Super admin has access to all churches
        if self.is_super_admin:
            return True

        # Other users can only access their assigned church
        return self.church_id == church_id

    def can_manage_user(self, target_user: "User") -> bool:
        """
        Check if this user can manage another user.

        Args:
            target_user: User to check management rights for

        Returns:
            True if can manage, False otherwise
        """
        # Super admin can manage all users
        if self.is_super_admin:
            return True

        # Church admin can manage users in their church
        if self.is_church_admin and self.church_id == target_user.church_id:
            # Cannot manage other church admins or super admins
            return not (target_user.is_church_admin or target_user.is_super_admin)

        return False

    def __str__(self) -> str:
        """String representation of the user."""
        return (
            f"User(id={self.id}, username='{self.username}', role='{self.role.value}')"
        )

    def __eq__(self, other) -> bool:
        """Check equality based on user ID."""
        if not isinstance(other, User):
            return False
        if self.id is None or other.id is None:
            return False
        return self.id == other.id

    def __hash__(self) -> int:
        """Hash based on user ID."""
        return hash(self.id) if self.id else hash(self.username)
