"""
Authentication Pydantic schemas for API requests and responses
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    """User login request schema"""

    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)
    remember_me: bool = False


class TokenResponse(BaseModel):
    """Token response schema"""

    access_token: str
    token_type: str = "bearer"
    expires_in: int


class UserResponse(BaseModel):
    """User information response schema"""

    id: int
    username: str
    email: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    role: str
    church_id: Optional[int] = None
    church_name: Optional[str] = None
    is_active: bool = True
    last_login: Optional[datetime] = None
    permissions: List[str] = []

    class Config:
        from_attributes = True


class LoginResponse(BaseModel):
    """User login response schema"""

    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse


class LogoutResponse(BaseModel):
    """Logout response schema"""

    message: str


class RefreshTokenRequest(BaseModel):
    """Refresh token request schema"""

    refresh_token: str


class RegisterRequest(BaseModel):
    """User registration request schema"""

    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)
    first_name: str = Field(..., min_length=1, max_length=50)
    last_name: str = Field(..., min_length=1, max_length=50)
    church_id: Optional[int] = None


class PasswordResetRequest(BaseModel):
    """Password reset request schema"""

    email: EmailStr


class PasswordChangeRequest(BaseModel):
    """Password change request schema"""

    current_password: str
    new_password: str = Field(..., min_length=6)


class PermissionResponse(BaseModel):
    """Permission response schema"""

    name: str
    description: Optional[str] = None


class RoleResponse(BaseModel):
    """Role response schema"""

    name: str
    description: Optional[str] = None
    permissions: List[PermissionResponse] = []
