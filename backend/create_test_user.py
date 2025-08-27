#!/usr/bin/env python3
"""
Script to create a test user for development and testing.
Run this to create an admin user you can use to test authentication.
"""

import sys
from pathlib import Path

# Add the backend directory to the path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from app.config import get_settings
from app.infrastructure.database.models import UserModel, Base, UserRole
from app.infrastructure.security.jwt_service import JWTAuthenticationService
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker


def create_test_user():
    """Create a test user for authentication testing."""
    settings = get_settings()

    # Create database engine and session
    engine = create_engine(settings.database_url, echo=True)

    # Create tables if they don't exist
    Base.metadata.create_all(bind=engine)

    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()

    try:
        # Check if user already exists
        existing_user = (
            db.query(UserModel).filter(UserModel.email == "admin@memberhub.com").first()
        )
        if existing_user:
            print("Test user already exists!")
            print(f"Email: admin@memberhub.com")
            print(f"Password: admin123")
            return

        # Create JWT service for password hashing
        jwt_service = JWTAuthenticationService()

        # Create test user
        test_user = UserModel(
            email="admin@memberhub.com",
            username="admin",
            password_hash=jwt_service.hash_password("admin123"),
            first_name="Admin",
            last_name="User",
            role=UserRole.SUPER_ADMIN,
            is_active=True,
            is_verified=True,
        )

        db.add(test_user)
        db.commit()
        db.refresh(test_user)

        print("✅ Test user created successfully!")
        print(f"📧 Email: admin@memberhub.com")
        print(f"🔑 Password: admin123")
        print(f"👤 Username: admin")
        print(f"🆔 User ID: {test_user.id}")
        print()
        print("You can now use these credentials to test the authentication endpoints.")

    except Exception as e:
        print(f"❌ Error creating test user: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    create_test_user()
