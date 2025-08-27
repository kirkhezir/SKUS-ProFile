# Infrastructure layer - External concerns
"""
Infrastructure layer exports
"""

# Database layer
from .database.connection import DatabaseConnection, get_database_session
from .database.models import Base, User, Member, Church, Event, Activity
from .database.repositories.sqlalchemy_repositories import (
    SQLAlchemyUserRepository,
    SQLAlchemyMemberRepository,
    SQLAlchemyChurchRepository,
    SQLAlchemyEventRepository,
    SQLAlchemyActivityRepository,
)
from .database.migration_manager import MigrationManager

# External services
from .external.email_service import EmailService, SMTPEmailService, MockEmailService
from .external.file_storage_service import (
    FileStorageService,
    LocalFileStorageService,
    MockFileStorageService,
)

# Security services
from .security.jwt_service import JWTService

# Dependency injection
from .container import (
    ServiceContainer,
    get_container,
    get_database,
    get_user_repository,
    get_member_repository,
    get_church_repository,
    get_event_repository,
    get_activity_repository,
    get_email_service,
    get_file_storage_service,
    get_jwt_service,
)

__all__ = [
    # Database
    "DatabaseConnection",
    "get_database_session",
    "Base",
    "User",
    "Member",
    "Church",
    "Event",
    "Activity",
    "SQLAlchemyUserRepository",
    "SQLAlchemyMemberRepository",
    "SQLAlchemyChurchRepository",
    "SQLAlchemyEventRepository",
    "SQLAlchemyActivityRepository",
    "MigrationManager",
    # External services
    "EmailService",
    "SMTPEmailService",
    "MockEmailService",
    "FileStorageService",
    "LocalFileStorageService",
    "MockFileStorageService",
    # Security
    "JWTService",
    # Dependency injection
    "ServiceContainer",
    "get_container",
    "get_database",
    "get_user_repository",
    "get_member_repository",
    "get_church_repository",
    "get_event_repository",
    "get_activity_repository",
    "get_email_service",
    "get_file_storage_service",
    "get_jwt_service",
]
