"""
Authentication API endpoints
"""

from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.application.services.auth_service import AuthService
from app.config import get_settings
from app.dependencies import get_auth_service, get_db
from app.infrastructure.middleware.rate_limiting import (
    api_rate_limit,
    auth_rate_limit,
    get_rate_limiter,
)
from app.infrastructure.security.jwt_service import JWTAuthenticationService
from app.infrastructure.security.sql_injection_prevention import SQLInjectionPrevention
from app.presentation.schemas.auth import (
    LoginRequest,
    LoginResponse,
    TokenResponse,
    UserResponse,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])
security = HTTPBearer()
settings = get_settings()
limiter = get_rate_limiter()


@router.post("/login", response_model=LoginResponse)
@auth_rate_limit()
async def login(
    request: Request,
    login_data: LoginRequest,
    db: Session = Depends(get_db),
    auth_service: AuthService = Depends(get_auth_service),
):
    """
    Authenticate user and return access token
    """
    try:
        # Sanitize input to prevent SQL injection
        username = SQLInjectionPrevention.sanitize_input(login_data.username)

        # Validate input
        if not SQLInjectionPrevention.validate_search_input(username):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid username format",
            )

        # Authenticate user
        user = await auth_service.authenticate_user(username, login_data.password)

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid username or password",
                headers={"WWW-Authenticate": "Bearer"},
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Account is inactive",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # Create JWT service
        jwt_service = JWTAuthenticationService()

        # Get user permissions (for now, basic permissions based on role)
        permissions = []
        if hasattr(user, "role") and user.role:
            role_value = (
                user.role.value if hasattr(user.role, "value") else str(user.role)
            )
            if role_value == "SUPER_ADMIN":
                permissions = ["read:all", "write:all", "delete:all"]
            elif role_value == "CHURCH_ADMIN":
                permissions = [
                    "read:church",
                    "write:church",
                    "read:members",
                    "write:members",
                ]
            elif role_value == "PASTOR":
                permissions = ["read:church", "read:members", "write:members"]
            elif role_value == "STAFF":
                permissions = ["read:members", "write:members"]

        # Create access token
        access_token = jwt_service.create_access_token(
            user_id=user.id,
            email=user.email,
            permissions=permissions,
            church_id=getattr(user, "church_id", None),
            expires_delta=timedelta(minutes=settings.access_token_expire_minutes),
        )

        # Update last login
        user.last_login = datetime.utcnow()
        await auth_service.user_repository.update(user)

        return LoginResponse(
            access_token=access_token,
            token_type="bearer",
            expires_in=settings.access_token_expire_minutes * 60,
            user=UserResponse(
                id=user.id,
                username=user.username or user.email,
                email=user.email,
                first_name=user.first_name,
                last_name=user.last_name,
                role=role_value if hasattr(user, "role") and user.role else "USER",
                church_id=getattr(user, "church_id", None),
                is_active=user.is_active,
                last_login=user.last_login,
                permissions=permissions,
            ),
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Authentication failed",
        )


@router.post("/logout")
@api_rate_limit()
def logout(
    request: Request, credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """
    Logout user and invalidate token
    """
    # For now, just return success (JWT tokens are stateless)
    # In production, you might want to maintain a blacklist of tokens
    return {"message": "Successfully logged out"}


@api_rate_limit()
async def get_current_user_dependency(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    auth_service: AuthService = Depends(get_auth_service),
) -> UserResponse:
    """
    Dependency to get current authenticated user
    """
    try:
        # Extract token from credentials
        token = credentials.credentials

        # Create JWT service
        jwt_service = JWTAuthenticationService()

        # Verify token and extract user ID
        user_id = jwt_service.extract_user_id(token)
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # Get user from database
        user = await auth_service.user_repository.get_by_id(user_id)
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or inactive",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # Extract permissions from token
        permissions = jwt_service.extract_permissions(token)

        # Get role value safely
        role_value = "USER"
        if hasattr(user, "role") and user.role:
            role_value = (
                user.role.value if hasattr(user.role, "value") else str(user.role)
            )

        return UserResponse(
            id=user.id,
            username=user.username or user.email,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            role=role_value,
            church_id=getattr(user, "church_id", None),
            is_active=user.is_active,
            last_login=user.last_login,
            permissions=permissions,
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )


@router.get("/me", response_model=UserResponse)
@api_rate_limit()
async def get_current_user_info(
    request: Request, current_user: UserResponse = Depends(get_current_user_dependency)
):
    """
    Get current authenticated user information
    """
    return current_user
