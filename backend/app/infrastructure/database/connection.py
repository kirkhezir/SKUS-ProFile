"""
Database configuration and connection management.
Handles SQLAlchemy engine creation, session management, and connection pooling.
"""

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator, Optional

from sqlalchemy import event
from sqlalchemy.engine import Engine
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.pool import NullPool, QueuePool

from ...config import get_settings
from .models import Base

logger = logging.getLogger(__name__)


class DatabaseConfig:
    """Database configuration management."""

    def __init__(self):
        self.settings = get_settings()
        self._engine: Optional[AsyncEngine] = None
        self._session_factory: Optional[async_sessionmaker] = None

    def get_database_url(self) -> str:
        """
        Get database URL from settings.

        Returns:
            Database URL string
        """
        if self.settings.database_url:
            return self.settings.database_url

        # Construct URL from components
        if self.settings.db_driver == "postgresql":
            return (
                f"postgresql+asyncpg://{self.settings.db_user}:"
                f"{self.settings.db_password}@{self.settings.db_host}:"
                f"{self.settings.db_port}/{self.settings.db_name}"
            )
        elif self.settings.db_driver == "sqlite":
            return f"sqlite+aiosqlite:///{self.settings.db_name}"
        else:
            raise ValueError(f"Unsupported database driver: {self.settings.db_driver}")

    def create_engine(self) -> AsyncEngine:
        """
        Create SQLAlchemy async engine.

        Returns:
            Configured async engine
        """
        database_url = self.get_database_url()

        engine_kwargs = {
            "echo": self.settings.debug,
            "future": True,
        }

        # Configure connection pooling based on database type
        if self.settings.db_driver == "postgresql":
            engine_kwargs.update(
                {
                    "poolclass": QueuePool,
                    "pool_size": self.settings.db_pool_size,
                    "max_overflow": self.settings.db_max_overflow,
                    "pool_timeout": self.settings.db_pool_timeout,
                    "pool_recycle": self.settings.db_pool_recycle,
                    "pool_pre_ping": True,
                }
            )
        elif self.settings.db_driver == "sqlite":
            # SQLite doesn't support connection pooling in the same way
            engine_kwargs.update(
                {"poolclass": NullPool, "connect_args": {"check_same_thread": False}}
            )

        engine = create_async_engine(database_url, **engine_kwargs)

        # Add event listeners
        self._setup_engine_events(engine.sync_engine)

        return engine

    def _setup_engine_events(self, engine: Engine) -> None:
        """
        Set up engine event listeners.

        Args:
            engine: SQLAlchemy engine
        """

        @event.listens_for(engine, "connect")
        def set_sqlite_pragma(dbapi_connection, connection_record):
            """Set SQLite pragma for foreign key constraints."""
            if "sqlite" in str(engine.url):
                cursor = dbapi_connection.cursor()
                cursor.execute("PRAGMA foreign_keys=ON")
                cursor.close()

        @event.listens_for(engine, "checkout")
        def receive_checkout(dbapi_connection, connection_record, connection_proxy):
            """Log database connection checkout."""
            logger.debug("Database connection checked out")

        @event.listens_for(engine, "checkin")
        def receive_checkin(dbapi_connection, connection_record):
            """Log database connection checkin."""
            logger.debug("Database connection checked in")

    def create_session_factory(self, engine: AsyncEngine) -> async_sessionmaker:
        """
        Create session factory.

        Args:
            engine: SQLAlchemy async engine

        Returns:
            Session factory
        """
        return async_sessionmaker(
            engine,
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=True,
            autocommit=False,
        )

    def get_engine(self) -> AsyncEngine:
        """
        Get or create database engine.

        Returns:
            Database engine
        """
        if self._engine is None:
            self._engine = self.create_engine()
        return self._engine

    def get_session_factory(self) -> async_sessionmaker:
        """
        Get or create session factory.

        Returns:
            Session factory
        """
        if self._session_factory is None:
            engine = self.get_engine()
            self._session_factory = self.create_session_factory(engine)
        return self._session_factory

    async def close(self) -> None:
        """Close database connections."""
        if self._engine:
            await self._engine.dispose()
            self._engine = None
            self._session_factory = None
            logger.info("Database connections closed")


# Global database configuration instance
db_config = DatabaseConfig()


async def create_tables() -> None:
    """
    Create all database tables.

    This should be called during application startup.
    """
    engine = db_config.get_engine()

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables created")


async def drop_tables() -> None:
    """
    Drop all database tables.

    This should only be used in development/testing.
    """
    engine = db_config.get_engine()

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        logger.info("Database tables dropped")


@asynccontextmanager
async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """
    Get database session context manager.

    Yields:
        Database session
    """
    session_factory = db_config.get_session_factory()

    async with session_factory() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def get_db_session_dependency() -> AsyncGenerator[AsyncSession, None]:
    """
    Database session dependency for FastAPI.

    Yields:
        Database session
    """
    async with get_db_session() as session:
        yield session


class DatabaseManager:
    """
    Database manager for application lifecycle management.
    """

    def __init__(self):
        self.db_config = db_config

    async def startup(self) -> None:
        """
        Initialize database on application startup.
        """
        try:
            # Test database connection
            async with get_db_session() as session:
                await session.execute("SELECT 1")

            logger.info("Database connection established")

            # Create tables if they don't exist
            if self.db_config.settings.create_tables_on_startup:
                await create_tables()

        except Exception as e:
            logger.error(f"Database startup failed: {e}")
            raise

    async def shutdown(self) -> None:
        """
        Clean up database on application shutdown.
        """
        try:
            await self.db_config.close()
            logger.info("Database shutdown completed")
        except Exception as e:
            logger.error(f"Database shutdown failed: {e}")

    async def health_check(self) -> bool:
        """
        Perform database health check.

        Returns:
            True if database is healthy
        """
        try:
            async with get_db_session() as session:
                await session.execute("SELECT 1")
            return True
        except Exception as e:
            logger.error(f"Database health check failed: {e}")
            return False


# Global database manager instance
db_manager = DatabaseManager()
