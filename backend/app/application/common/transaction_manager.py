"""
Transaction management for application layer.
Provides database transaction handling and rollback capabilities.
"""

import logging
from abc import ABC, abstractmethod
from contextlib import asynccontextmanager
from functools import wraps
from typing import Any, AsyncGenerator, Callable, TypeVar

logger = logging.getLogger(__name__)

T = TypeVar("T")


class ITransactionManager(ABC):
    """Interface for transaction management."""

    @abstractmethod
    @asynccontextmanager
    async def transaction(self) -> AsyncGenerator[None, None]:
        """Context manager for database transactions."""
        pass

    @abstractmethod
    async def begin_transaction(self) -> None:
        """Begin a new transaction."""
        pass

    @abstractmethod
    async def commit_transaction(self) -> None:
        """Commit the current transaction."""
        pass

    @abstractmethod
    async def rollback_transaction(self) -> None:
        """Rollback the current transaction."""
        pass


class TransactionManager(ITransactionManager):
    """
    Database transaction manager implementation.

    Handles transaction lifecycle and provides context managers
    for automatic transaction management.
    """

    def __init__(self, session_factory: Callable):
        """
        Initialize transaction manager.

        Args:
            session_factory: Function that returns database session
        """
        self.session_factory = session_factory
        self._current_session = None

    @asynccontextmanager
    async def transaction(self) -> AsyncGenerator[None, None]:
        """
        Context manager for database transactions.

        Automatically handles commit/rollback based on success/failure.
        """
        session = None
        try:
            session = await self.session_factory()
            self._current_session = session

            await session.begin()
            logger.debug("Transaction started")

            yield

            await session.commit()
            logger.debug("Transaction committed")

        except Exception as e:
            if session:
                await session.rollback()
                logger.error(f"Transaction rolled back due to error: {e}")
            raise
        finally:
            if session:
                await session.close()
            self._current_session = None

    async def begin_transaction(self) -> None:
        """Begin a new transaction."""
        if not self._current_session:
            self._current_session = await self.session_factory()
        await self._current_session.begin()
        logger.debug("Transaction started manually")

    async def commit_transaction(self) -> None:
        """Commit the current transaction."""
        if self._current_session:
            await self._current_session.commit()
            logger.debug("Transaction committed manually")

    async def rollback_transaction(self) -> None:
        """Rollback the current transaction."""
        if self._current_session:
            await self._current_session.rollback()
            logger.warning("Transaction rolled back manually")


def transactional(transaction_manager: ITransactionManager):
    """
    Decorator for automatic transaction management.

    Wraps method execution in a database transaction.
    Automatically commits on success, rolls back on failure.
    """

    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        @wraps(func)
        async def wrapper(*args, **kwargs) -> T:
            async with transaction_manager.transaction():
                return await func(*args, **kwargs)

        return wrapper

    return decorator


class UnitOfWork:
    """
    Unit of Work pattern implementation.

    Tracks changes across multiple repositories and ensures
    they are all committed or rolled back together.
    """

    def __init__(self, transaction_manager: ITransactionManager):
        self.transaction_manager = transaction_manager
        self._repositories = {}
        self._new_entities = []
        self._dirty_entities = []
        self._removed_entities = []

    def register_repository(self, name: str, repository: Any) -> None:
        """Register a repository with the unit of work."""
        self._repositories[name] = repository

    def register_new(self, entity: Any) -> None:
        """Register a new entity to be inserted."""
        self._new_entities.append(entity)

    def register_dirty(self, entity: Any) -> None:
        """Register a dirty entity to be updated."""
        if entity not in self._dirty_entities:
            self._dirty_entities.append(entity)

    def register_removed(self, entity: Any) -> None:
        """Register an entity to be deleted."""
        self._removed_entities.append(entity)

    async def commit(self) -> None:
        """
        Commit all changes in a single transaction.

        Inserts new entities, updates dirty entities, and deletes removed entities.
        """
        async with self.transaction_manager.transaction():
            try:
                # Insert new entities
                for entity in self._new_entities:
                    # Repository-specific insertion logic would go here
                    logger.debug(f"Inserting new entity: {entity}")

                # Update dirty entities
                for entity in self._dirty_entities:
                    # Repository-specific update logic would go here
                    logger.debug(f"Updating dirty entity: {entity}")

                # Delete removed entities
                for entity in self._removed_entities:
                    # Repository-specific deletion logic would go here
                    logger.debug(f"Deleting removed entity: {entity}")

                # Clear tracking lists
                self._clear_tracking()

                logger.info("Unit of work committed successfully")

            except Exception as e:
                logger.error(f"Unit of work commit failed: {e}")
                self._clear_tracking()
                raise

    def _clear_tracking(self) -> None:
        """Clear all tracking lists."""
        self._new_entities.clear()
        self._dirty_entities.clear()
        self._removed_entities.clear()
