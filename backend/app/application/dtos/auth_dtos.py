"""
Authentication DTOs for user authentication and authorization.
"""

from dataclasses import dataclass
from typing import Optional, List
from datetime import datetime

from .common_dtos import ValidationError


@dataclass
class LoginRequest:
    """User login request."""

    username: str
    password: str
    remember_me: bool = False

    def __post_init__(self):
        if not self.username or not self.username.strip():
            raise ValueError("Username is required")
        if not self.password:
            raise ValueError("Password is required")

        self.username = self.username.strip().lower()


@dataclass
class LoginResponse:
    """User login response."""

    access_token: str
    refresh_token: str
    token_type: str
    expires_in: int
    user_id: int
    username: str
    role: str
    church_id: Optional[int]
    permissions: List[str]


@dataclass
class RegisterRequest:
    """User registration request."""

    username: str
    email: str
    password: str
    confirm_password: str
    first_name: str
    last_name: str
    church_id: Optional[int] = None
    role: str = "STAFF"

    def __post_init__(self):
        # Validate required fields
        if not self.username or not self.username.strip():
            raise ValueError("Username is required")
        if not self.email or not self.email.strip():
            raise ValueError("Email is required")
        if not self.password:
            raise ValueError("Password is required")
        if not self.first_name or not self.first_name.strip():
            raise ValueError("First name is required")
        if not self.last_name or not self.last_name.strip():
            raise ValueError("Last name is required")

        # Validate password confirmation
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match")

        # Validate email format (basic)
        if "@" not in self.email:
            raise ValueError("Invalid email format")

        # Normalize fields
        self.username = self.username.strip().lower()
        self.email = self.email.strip().lower()
        self.first_name = self.first_name.strip()
        self.last_name = self.last_name.strip()


@dataclass
class RegisterResponse:
    """User registration response."""

    user_id: int
    username: str
    email: str
    full_name: str
    role: str
    church_id: Optional[int]
    created_at: datetime


@dataclass
class PasswordResetRequest:
    """Password reset request."""

    email: str

    def __post_init__(self):
        if not self.email or not self.email.strip():
            raise ValueError("Email is required")
        if "@" not in self.email:
            raise ValueError("Invalid email format")

        self.email = self.email.strip().lower()


@dataclass
class PasswordResetResponse:
    """Password reset response."""

    message: str
    reset_token: Optional[str] = None  # Only for testing, not sent in production


@dataclass
class PasswordResetConfirmRequest:
    """Password reset confirmation request."""

    reset_token: str
    new_password: str
    confirm_password: str

    def __post_init__(self):
        if not self.reset_token:
            raise ValueError("Reset token is required")
        if not self.new_password:
            raise ValueError("New password is required")
        if self.new_password != self.confirm_password:
            raise ValueError("Passwords do not match")


@dataclass
class PasswordResetConfirmResponse:
    """Password reset confirmation response."""

    message: str
    user_id: int


@dataclass
class RefreshTokenRequest:
    """Refresh token request."""

    refresh_token: str

    def __post_init__(self):
        if not self.refresh_token:
            raise ValueError("Refresh token is required")


@dataclass
class RefreshTokenResponse:
    """Refresh token response."""

    access_token: str
    refresh_token: str
    token_type: str
    expires_in: int


@dataclass
class ChangePasswordRequest:
    """Change password request."""

    current_password: str
    new_password: str
    confirm_password: str

    def __post_init__(self):
        if not self.current_password:
            raise ValueError("Current password is required")
        if not self.new_password:
            raise ValueError("New password is required")
        if self.new_password != self.confirm_password:
            raise ValueError("Passwords do not match")
        if self.current_password == self.new_password:
            raise ValueError("New password must be different from current password")


@dataclass
class ChangePasswordResponse:
    """Change password response."""

    message: str
    user_id: int


@dataclass
class UserProfileResponse:
    """User profile response."""

    user_id: int
    username: str
    email: str
    first_name: str
    last_name: str
    full_name: str
    role: str
    church_id: Optional[int]
    church_name: Optional[str]
    is_active: bool
    last_login: Optional[datetime]
    created_at: datetime
    permissions: List[str]


@dataclass
class UpdateProfileRequest:
    """Update user profile request."""

    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None

    def __post_init__(self):
        # Validate email format if provided
        if self.email and "@" not in self.email:
            raise ValueError("Invalid email format")

        # Normalize fields
        if self.first_name:
            self.first_name = self.first_name.strip()
        if self.last_name:
            self.last_name = self.last_name.strip()
        if self.email:
            self.email = self.email.strip().lower()


@dataclass
class UpdateProfileResponse:
    """Update user profile response."""

    message: str
    user: UserProfileResponse


@dataclass
class LogoutRequest:
    """User logout request."""

    access_token: str
    refresh_token: Optional[str] = None


@dataclass
class LogoutResponse:
    """User logout response."""

    message: str
