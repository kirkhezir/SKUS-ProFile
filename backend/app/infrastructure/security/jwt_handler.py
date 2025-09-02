"""
JWT Handler wrapper for backward compatibility.
Provides a simplified interface to JWT operations.
"""

from datetime import datetime, timedelta
from typing import Any, Dict, Optional

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.config import settings


class JWTHandler:
    """
    JWT handler for token operations.
    """

    def __init__(self):
        self.algorithm = settings.algorithm
        self.pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

    def encode_token(
        self, user_id: int, username: str, expires_delta: Optional[timedelta] = None
    ) -> str:
        """
        Create JWT access token.

        Args:
            user_id: User ID
            username: Username
            expires_delta: Token expiration time

        Returns:
            JWT token string
        """
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(hours=8)

        to_encode = {
            "sub": username,
            "user_id": user_id,
            "exp": expire,
            "iat": datetime.utcnow(),
        }

        return jwt.encode(to_encode, settings.secret_key, algorithm=self.algorithm)

    def decode_token(self, token: str) -> Dict[str, Any]:
        """
        Decode JWT token.

        Args:
            token: JWT token string

        Returns:
            Token payload

        Raises:
            JWTError: If token is invalid
        """
        return jwt.decode(token, settings.secret_key, algorithms=[self.algorithm])

    def hash_password(self, password: str) -> str:
        """Hash a password using bcrypt."""
        return self.pwd_context.hash(password)

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """Verify a password against its hash."""
        return self.pwd_context.verify(plain_password, hashed_password)
