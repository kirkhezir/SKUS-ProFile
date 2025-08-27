"""
Database migration management using Alembic.
Handles database schema versioning and migration execution.
"""

import os
import logging
from pathlib import Path
from typing import Optional
from alembic import command
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import inspect

from app.config import settings

logger = logging.getLogger(__name__)


class MigrationManager:
    """
    Database migration manager.

    Provides high-level interface for database migration operations.
    """

    def __init__(self):
        self.config = self._get_alembic_config()

    def _get_alembic_config(self) -> Config:
        """
        Get Alembic configuration.

        Returns:
            Alembic config object
        """
        # Get the path to alembic.ini
        backend_dir = Path(__file__).parent.parent.parent.parent.parent
        alembic_ini_path = backend_dir / "alembic.ini"

        if not alembic_ini_path.exists():
            raise FileNotFoundError(
                f"Alembic configuration not found at {alembic_ini_path}"
            )

        config = Config(str(alembic_ini_path))

        # Set the database URL
        database_url = settings.database_url
        # Convert async URL to sync URL for Alembic
        if database_url.startswith("postgresql+asyncpg://"):
            database_url = database_url.replace(
                "postgresql+asyncpg://", "postgresql://"
            )
        elif database_url.startswith("sqlite+aiosqlite://"):
            database_url = database_url.replace("sqlite+aiosqlite://", "sqlite://")

        config.set_main_option("sqlalchemy.url", database_url)

        return config

    def create_migration(
        self, message: str, autogenerate: bool = True, head: str = "head"
    ) -> str:
        """
        Create a new migration.

        Args:
            message: Migration message
            autogenerate: Whether to auto-generate migration from model changes
            head: Head revision to use

        Returns:
            Migration file path
        """
        try:
            if autogenerate:
                command.revision(
                    self.config, message=message, autogenerate=True, head=head
                )
            else:
                command.revision(self.config, message=message, head=head)

            logger.info(f"Created migration: {message}")

            # Get the path of the created migration
            script_dir = ScriptDirectory.from_config(self.config)
            latest_revision = script_dir.get_current_head()

            return latest_revision

        except Exception as e:
            logger.error(f"Failed to create migration: {e}")
            raise

    def upgrade(self, revision: str = "head") -> None:
        """
        Upgrade database to a specific revision.

        Args:
            revision: Target revision (default: head)
        """
        try:
            command.upgrade(self.config, revision)
            logger.info(f"Database upgraded to revision: {revision}")
        except Exception as e:
            logger.error(f"Failed to upgrade database: {e}")
            raise

    def downgrade(self, revision: str) -> None:
        """
        Downgrade database to a specific revision.

        Args:
            revision: Target revision
        """
        try:
            command.downgrade(self.config, revision)
            logger.info(f"Database downgraded to revision: {revision}")
        except Exception as e:
            logger.error(f"Failed to downgrade database: {e}")
            raise

    def get_current_revision(self) -> Optional[str]:
        """
        Get current database revision.

        Returns:
            Current revision or None if no migrations applied
        """
        try:
            from sqlalchemy import create_engine

            engine = create_engine(settings.database_url)

            with engine.connect() as connection:
                context = MigrationContext.configure(connection)
                return context.get_current_revision()

        except Exception as e:
            logger.error(f"Failed to get current revision: {e}")
            return None

    def get_revision_history(self) -> list:
        """
        Get migration history.

        Returns:
            List of revisions
        """
        try:
            script_dir = ScriptDirectory.from_config(self.config)
            revisions = []

            for revision in script_dir.walk_revisions():
                revisions.append(
                    {
                        "revision": revision.revision,
                        "down_revision": revision.down_revision,
                        "branch_labels": revision.branch_labels,
                        "depends_on": revision.depends_on,
                        "doc": revision.doc,
                    }
                )

            return revisions

        except Exception as e:
            logger.error(f"Failed to get revision history: {e}")
            return []

    def check_migration_status(self) -> dict:
        """
        Check migration status.

        Returns:
            Dictionary with migration status information
        """
        try:
            current_revision = self.get_current_revision()
            script_dir = ScriptDirectory.from_config(self.config)
            head_revision = script_dir.get_current_head()

            # Check if there are pending migrations
            pending_migrations = []
            if current_revision != head_revision:
                for revision in script_dir.iterate_revisions(
                    head_revision, current_revision
                ):
                    if revision.revision != current_revision:
                        pending_migrations.append(
                            {"revision": revision.revision, "doc": revision.doc}
                        )

            return {
                "current_revision": current_revision,
                "head_revision": head_revision,
                "is_up_to_date": current_revision == head_revision,
                "pending_migrations": pending_migrations,
            }

        except Exception as e:
            logger.error(f"Failed to check migration status: {e}")
            return {
                "current_revision": None,
                "head_revision": None,
                "is_up_to_date": False,
                "pending_migrations": [],
                "error": str(e),
            }

    def stamp_database(self, revision: str = "head") -> None:
        """
        Stamp database with a specific revision without running migrations.

        Args:
            revision: Revision to stamp
        """
        try:
            command.stamp(self.config, revision)
            logger.info(f"Database stamped with revision: {revision}")
        except Exception as e:
            logger.error(f"Failed to stamp database: {e}")
            raise

    def show_history(self, verbose: bool = False) -> None:
        """
        Show migration history.

        Args:
            verbose: Whether to show verbose output
        """
        try:
            command.history(self.config, verbose=verbose)
        except Exception as e:
            logger.error(f"Failed to show history: {e}")
            raise

    def show_current(self, verbose: bool = False) -> None:
        """
        Show current revision.

        Args:
            verbose: Whether to show verbose output
        """
        try:
            command.current(self.config, verbose=verbose)
        except Exception as e:
            logger.error(f"Failed to show current revision: {e}")
            raise

    def show_heads(self, verbose: bool = False) -> None:
        """
        Show head revisions.

        Args:
            verbose: Whether to show verbose output
        """
        try:
            command.heads(self.config, verbose=verbose)
        except Exception as e:
            logger.error(f"Failed to show heads: {e}")
            raise

    def verify_database_schema(self) -> bool:
        """
        Verify that database schema matches current models.

        Returns:
            True if schema is up to date
        """
        try:
            from sqlalchemy import create_engine

            engine = create_engine(settings.database_url)

            with engine.connect() as connection:
                # Get current database schema
                inspector = inspect(connection)
                db_tables = inspector.get_table_names()

                # Get expected tables from models
                from ..models import Base

                model_tables = list(Base.metadata.tables.keys())

                # Check if all model tables exist in database
                missing_tables = set(model_tables) - set(db_tables)
                extra_tables = set(db_tables) - set(model_tables) - {"alembic_version"}

                if missing_tables or extra_tables:
                    logger.warning(
                        f"Schema mismatch - Missing tables: {missing_tables}, Extra tables: {extra_tables}"
                    )
                    return False

                return True

        except Exception as e:
            logger.error(f"Failed to verify database schema: {e}")
            return False

    def init_alembic(self) -> None:
        """
        Initialize Alembic in the project.

        This creates the alembic directory and configuration.
        """
        try:
            backend_dir = Path(__file__).parent.parent.parent.parent
            command.init(self.config, str(backend_dir / "alembic"))
            logger.info("Alembic initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Alembic: {e}")
            raise


# Migration manager factory function
def get_migration_manager() -> MigrationManager:
    """Get migration manager instance."""
    return MigrationManager()
