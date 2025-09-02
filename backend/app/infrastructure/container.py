"""
Dependency injection configuration for the infrastructure layer
"""

import os
from functools import lru_cache
from typing import Any, Dict

from app.config import get_settings
from app.infrastructure.database.connection import DatabaseConnection
from app.infrastructure.database.repositories import (
    SQLAlchemyActivityRepository,
    SQLAlchemyChurchRepository,
    SQLAlchemyEventRepository,
    SQLAlchemyMemberRepository,
    SQLAlchemyUserRepository,
)
from app.infrastructure.external.email_service import MockEmailService, SMTPEmailService
from app.infrastructure.external.file_storage_service import (
    LocalFileStorageService,
    MockFileStorageService,
)
from app.infrastructure.security.jwt_service import JWTService


class ServiceContainer:
    """Dependency injection container for infrastructure services"""

    def __init__(self):
        self._services: Dict[str, Any] = {}
        self._settings = get_settings()
        self._setup_services()

    def _setup_services(self):
        """Initialize all infrastructure services"""
        # Database connection
        self._services["database"] = DatabaseConnection(
            database_url=self._settings.DATABASE_URL, echo=self._settings.DB_ECHO
        )

        # Repositories
        db_session = self._services["database"].get_session
        self._services["user_repository"] = SQLAlchemyUserRepository(db_session)
        self._services["member_repository"] = SQLAlchemyMemberRepository(db_session)
        self._services["church_repository"] = SQLAlchemyChurchRepository(db_session)
        self._services["event_repository"] = SQLAlchemyEventRepository(db_session)
        self._services["activity_repository"] = SQLAlchemyActivityRepository(db_session)

        # Email service
        if self._settings.ENVIRONMENT == "test":
            self._services["email_service"] = MockEmailService()
        else:
            self._services["email_service"] = SMTPEmailService(
                smtp_server=self._settings.SMTP_SERVER,
                smtp_port=self._settings.SMTP_PORT,
                username=self._settings.SMTP_USERNAME,
                password=self._settings.SMTP_PASSWORD,
                use_tls=self._settings.SMTP_USE_TLS,
            )

        # File storage service
        if self._settings.ENVIRONMENT == "test":
            self._services["file_storage_service"] = MockFileStorageService()
        else:
            self._services["file_storage_service"] = LocalFileStorageService(
                base_path=self._settings.UPLOAD_DIR,
                max_file_size=self._settings.MAX_FILE_SIZE,
            )

        # JWT service
        self._services["jwt_service"] = JWTService(
            secret_key=self._settings.SECRET_KEY,
            algorithm=self._settings.ALGORITHM,
            access_token_expire_minutes=self._settings.ACCESS_TOKEN_EXPIRE_MINUTES,
        )

    def get(self, service_name: str) -> Any:
        """Get a service instance by name"""
        if service_name not in self._services:
            raise ValueError(f"Service '{service_name}' not found")
        return self._services[service_name]

    def get_database(self) -> DatabaseConnection:
        """Get database connection"""
        return self.get("database")

    def get_user_repository(self) -> SQLAlchemyUserRepository:
        """Get user repository"""
        return self.get("user_repository")

    def get_member_repository(self) -> SQLAlchemyMemberRepository:
        """Get member repository"""
        return self.get("member_repository")

    def get_church_repository(self) -> SQLAlchemyChurchRepository:
        """Get church repository"""
        return self.get("church_repository")

    def get_event_repository(self) -> SQLAlchemyEventRepository:
        """Get event repository"""
        return self.get("event_repository")

    def get_activity_repository(self) -> SQLAlchemyActivityRepository:
        """Get activity repository"""
        return self.get("activity_repository")

    def get_email_service(self):
        """Get email service"""
        return self.get("email_service")

    def get_file_storage_service(self):
        """Get file storage service"""
        return self.get("file_storage_service")

    def get_jwt_service(self) -> JWTService:
        """Get JWT service"""
        return self.get("jwt_service")


@lru_cache()
def get_container() -> ServiceContainer:
    """Get the global service container instance"""
    return ServiceContainer()


# Convenience functions for getting services
def get_database() -> DatabaseConnection:
    """Get database connection"""
    return get_container().get_database()


def get_user_repository() -> SQLAlchemyUserRepository:
    """Get user repository"""
    return get_container().get_user_repository()


def get_member_repository() -> SQLAlchemyMemberRepository:
    """Get member repository"""
    return get_container().get_member_repository()


def get_church_repository() -> SQLAlchemyChurchRepository:
    """Get church repository"""
    return get_container().get_church_repository()


def get_event_repository() -> SQLAlchemyEventRepository:
    """Get event repository"""
    return get_container().get_event_repository()


def get_activity_repository() -> SQLAlchemyActivityRepository:
    """Get activity repository"""
    return get_container().get_activity_repository()


def get_email_service():
    """Get email service"""
    return get_container().get_email_service()


def get_file_storage_service():
    """Get file storage service"""
    return get_container().get_file_storage_service()


def get_jwt_service() -> JWTService:
    """Get JWT service"""
    return get_container().get_jwt_service()
