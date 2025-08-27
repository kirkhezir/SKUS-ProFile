"""
Authentication API endpoints
"""

from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.presentation.schemas.auth import (
    LoginRequest,
    LoginResponse,
    UserResponse,
    TokenResponse,
    LogoutResponse,
)
from app.application.services.auth_service import AuthService
from app.dependencies import get_db, get_auth_service, get_current_user
from app.infrastructure.security.jwt_handler import JWTHandler

router = APIRouter(prefix="/auth", tags=["Authentication"])
security = HTTPBearer()


@router.post("/login", response_model=LoginResponse)
async def login(
    login_data: LoginRequest,
    db: Session = Depends(get_db),
    auth_service: AuthService = Depends(get_auth_service),
):
    """
    Authenticate user and return access token
    """
    try:
        # For now, return a simple mock response
        # TODO: Implement actual authentication logic
        return LoginResponse(
            access_token="mock_token",
            token_type="bearer",
            expires_in=28800,
            user=UserResponse(
                id=1,
                username=login_data.username,
                email="user@example.com",
                role="ADMIN",
            ),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )


@router.post("/logout", response_model=LogoutResponse)
async def logout(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    Logout user and invalidate token
    """
    return LogoutResponse(message="Successfully logged out")


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user=Depends(get_current_user)):
    """
    Get current authenticated user information
    """
    # For now, return a mock user
    # TODO: Implement actual user retrieval
    return UserResponse(
        id=1, username="mock_user", email="user@example.com", role="ADMIN"
    )


async def get_current_user_dependency(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> UserResponse:
    """
    Dependency to get current authenticated user
    """
    # For now, return a mock user
    # TODO: Implement actual user authentication
    return UserResponse(
        id=1, username="mock_user", email="user@example.com", role="ADMIN"
    )
