"""
Test configuration and fixtures for MemberHub tests.
"""

import pytest
import asyncio
from typing import Generator, AsyncGenerator
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from httpx import AsyncClient
from fastapi.testclient import TestClient

from app.main import app
from app.infrastructure.database.models import Base
from app.infrastructure.database.database import get_db
from app.infrastructure.security.jwt_service import JWTAuthenticationService


# Test database URL (in-memory SQLite)
TEST_DATABASE_URL = "sqlite:///:memory:"

# Create test engine with special configuration for SQLite
test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={
        "check_same_thread": False,
    },
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture(scope="session")
def event_loop() -> Generator[asyncio.AbstractEventLoop, None, None]:
    """Create an instance of the default event loop for the test session."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="function")
def db_session():
    """Create a test database session."""
    # Create tables
    Base.metadata.create_all(bind=test_engine)

    # Create session
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        # Drop tables
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture(scope="function")
def client(db_session):
    """Create a test client with dependency overrides."""

    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


@pytest.fixture(scope="function")
async def async_client(db_session):
    """Create an async test client."""

    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db

    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac

    app.dependency_overrides.clear()


@pytest.fixture
def jwt_service():
    """Create JWT service instance for testing."""
    return JWTAuthenticationService()


@pytest.fixture
def auth_headers(jwt_service):
    """Create authorization headers for testing."""

    def _auth_headers(user_id: int = 1, role: str = "CHURCH_ADMIN"):
        token = jwt_service.create_access_token(
            user_id=user_id,
            username="testuser",
            email="test@example.com",
            role=role,
            church_id=1,
        )
        return {"Authorization": f"Bearer {token}"}

    return _auth_headers


@pytest.fixture
def admin_headers(auth_headers):
    """Create admin authorization headers."""
    return auth_headers(user_id=1, role="SUPER_ADMIN")


@pytest.fixture
def member_headers(auth_headers):
    """Create member authorization headers."""
    return auth_headers(user_id=2, role="MEMBER")
