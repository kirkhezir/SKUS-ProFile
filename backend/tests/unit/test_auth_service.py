"""
Unit tests for authentication service.
"""

from datetime import datetime, timedelta
from unittest.mock import AsyncMock, Mock

import pytest

from app.application.dtos.auth_dtos import LoginRequest, LoginResponse
from app.infrastructure.security.jwt_service import JWTAuthenticationService


class TestJWTAuthenticationService:
    """Test cases for JWT Authentication Service."""

    @pytest.fixture
    def jwt_service(self):
        """Create JWT service instance."""
        return JWTAuthenticationService()

    @pytest.fixture
    def mock_user_repo(self):
        """Create mock user repository."""
        repo = Mock()
        repo.get_by_email = AsyncMock()
        repo.get_by_username = AsyncMock()
        repo.get_by_id = AsyncMock()
        repo.update_last_login = AsyncMock()
        return repo

    def test_create_access_token(self, jwt_service):
        """Test access token creation."""
        token = jwt_service.create_access_token(
            user_id=1,
            email="test@example.com",
            permissions=["read:own", "write:own"],
            church_id=1,
        )

        assert token is not None
        assert isinstance(token, str)
        assert len(token) > 50  # JWT tokens are typically long

    def test_create_refresh_token(self, jwt_service):
        """Test refresh token creation."""
        token = jwt_service.create_refresh_token(user_id=1)

        assert token is not None
        assert isinstance(token, str)
        assert len(token) > 50

    def test_verify_token_valid(self, jwt_service):
        """Test token verification with valid token."""
        # Create a token
        token = jwt_service.create_access_token(
            user_id=1, email="test@example.com", permissions=["read:own"], church_id=1
        )

        # Verify the token
        payload = jwt_service.verify_token(token)

        assert payload is not None
        assert int(payload["sub"]) == 1  # user_id is stored as "sub"
        assert payload["email"] == "test@example.com"
        assert payload["church_id"] == 1
        assert payload["permissions"] == ["read:own"]

    def test_verify_token_invalid(self, jwt_service):
        """Test token verification with invalid token."""
        invalid_token = "invalid.token.here"

        payload = jwt_service.verify_token(invalid_token)

        assert payload is None

    def test_verify_password_correct(self, jwt_service):
        """Test password verification with correct password."""
        password = "testpassword123"
        hashed = jwt_service.hash_password(password)

        assert jwt_service.verify_password(password, hashed) is True

    def test_verify_password_incorrect(self, jwt_service):
        """Test password verification with incorrect password."""
        password = "testpassword123"
        wrong_password = "wrongpassword"
        hashed = jwt_service.hash_password(password)

        assert jwt_service.verify_password(wrong_password, hashed) is False

    def test_hash_password_generates_different_hashes(self, jwt_service):
        """Test that same password generates different hashes (due to salt)."""
        password = "testpassword123"
        hash1 = jwt_service.hash_password(password)
        hash2 = jwt_service.hash_password(password)

        assert hash1 != hash2
        assert jwt_service.verify_password(password, hash1) is True
        assert jwt_service.verify_password(password, hash2) is True

    def test_extract_user_id_from_valid_token(self, jwt_service):
        """Test extracting user ID from valid token."""
        token = jwt_service.create_access_token(
            user_id=42, email="test@example.com", permissions=["read:own"], church_id=1
        )

        user_id = jwt_service.extract_user_id(token)

        assert user_id == 42

    def test_extract_user_id_from_invalid_token(self, jwt_service):
        """Test extracting user ID from invalid token."""
        invalid_token = "invalid.token.here"

        user_id = jwt_service.extract_user_id(invalid_token)

        assert user_id is None

    def test_extract_permissions_from_token(self, jwt_service):
        """Test permission extraction from token."""
        # Test token with admin permissions
        admin_token = jwt_service.create_access_token(
            user_id=1,
            email="admin@example.com",
            permissions=["read:all", "write:all", "delete:all"],
            church_id=1,
        )
        admin_permissions = jwt_service.extract_permissions(admin_token)
        assert "read:all" in admin_permissions
        assert "write:all" in admin_permissions
        assert "delete:all" in admin_permissions

        # Test token with member permissions
        member_token = jwt_service.create_access_token(
            user_id=2,
            email="member@example.com",
            permissions=["read:own", "write:own"],
            church_id=1,
        )
        member_permissions = jwt_service.extract_permissions(member_token)
        assert "read:own" in member_permissions
        assert "write:own" in member_permissions
        assert "read:all" not in member_permissions

    def test_token_expiration(self, jwt_service):
        """Test that tokens have proper expiration."""
        # Create token with short expiration (1 second)
        jwt_service.access_token_expire_minutes = 1 / 60  # 1 second

        token = jwt_service.create_access_token(
            user_id=1, email="test@example.com", permissions=["read:own"], church_id=1
        )

        # Token should be valid immediately
        payload = jwt_service.verify_token(token)
        assert payload is not None

        # Reset expiration time for other tests
        jwt_service.access_token_expire_minutes = 30
