"""
Database migration manager using Alembic
"""

import os
from pathlib import Path
from typing import Optional, List
from alembic import command
from alembic.config import Config
from alembic.script import ScriptDirectory
from alembic.runtime.migration import MigrationContext
from sqlalchemy import text
from app.infrastructure.database.connection import DatabaseConnection


class MigrationManager:
    """Manages database migrations using Alembic"""

    def __init__(self, database_connection: DatabaseConnection):
        self.db = database_connection
        self.alembic_config = self._setup_alembic_config()

    def _setup_alembic_config(self) -> Config:
        """Setup Alembic configuration"""
        # Get the path to alembic.ini
        backend_dir = Path(__file__).parent.parent.parent.parent
        alembic_ini_path = backend_dir / "alembic.ini"

        # Create Alembic config
        config = Config(str(alembic_ini_path))

        # Set the database URL
        config.set_main_option("sqlalchemy.url", str(self.db.database_url))

        # Set the script location
        migrations_dir = Path(__file__).parent / "migrations"
        config.set_main_option("script_location", str(migrations_dir))

        return config

    async def create_migration(self, message: str, autogenerate: bool = True) -> str:
        """Create a new migration"""
        try:
            # Generate the migration
            command.revision(
                self.alembic_config, message=message, autogenerate=autogenerate
            )
            return f"Migration '{message}' created successfully"
        except Exception as e:
            raise Exception(f"Failed to create migration: {str(e)}")

    async def upgrade(self, revision: str = "head") -> str:
        """Upgrade database to specified revision"""
        try:
            command.upgrade(self.alembic_config, revision)
            return f"Database upgraded to {revision}"
        except Exception as e:
            raise Exception(f"Failed to upgrade database: {str(e)}")

    async def downgrade(self, revision: str) -> str:
        """Downgrade database to specified revision"""
        try:
            command.downgrade(self.alembic_config, revision)
            return f"Database downgraded to {revision}"
        except Exception as e:
            raise Exception(f"Failed to downgrade database: {str(e)}")

    async def current_revision(self) -> Optional[str]:
        """Get current database revision"""
        try:
            async with self.db.get_session() as session:
                connection = await session.connection()
                context = MigrationContext.configure(connection.sync_connection)
                return context.get_current_revision()
        except Exception as e:
            raise Exception(f"Failed to get current revision: {str(e)}")

    async def get_history(self) -> List[dict]:
        """Get migration history"""
        try:
            script = ScriptDirectory.from_config(self.alembic_config)
            revisions = []

            for revision in script.walk_revisions():
                revisions.append(
                    {
                        "revision": revision.revision,
                        "down_revision": revision.down_revision,
                        "branch_labels": revision.branch_labels,
                        "message": revision.doc,
                        "create_date": getattr(revision, "create_date", None),
                    }
                )

            return revisions
        except Exception as e:
            raise Exception(f"Failed to get migration history: {str(e)}")

    async def init_database(self) -> str:
        """Initialize database with all migrations"""
        try:
            # Create all tables
            await self.db.create_tables()

            # Stamp the database with the latest revision
            command.stamp(self.alembic_config, "head")

            return "Database initialized successfully"
        except Exception as e:
            raise Exception(f"Failed to initialize database: {str(e)}")

    async def check_migration_status(self) -> dict:
        """Check if database needs migration"""
        try:
            current = await self.current_revision()
            script = ScriptDirectory.from_config(self.alembic_config)
            head = script.get_current_head()

            return {
                "current_revision": current,
                "head_revision": head,
                "needs_upgrade": current != head,
                "is_initialized": current is not None,
            }
        except Exception as e:
            raise Exception(f"Failed to check migration status: {str(e)}")

    async def reset_database(self) -> str:
        """Reset database by dropping and recreating all tables"""
        try:
            # Drop all tables
            await self.db.drop_tables()

            # Initialize database
            return await self.init_database()
        except Exception as e:
            raise Exception(f"Failed to reset database: {str(e)}")
