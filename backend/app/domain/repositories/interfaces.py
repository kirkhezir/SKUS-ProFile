"""
Domain repository interfaces.
Defines contracts for data access operations.
"""

from abc import ABC, abstractmethod
from datetime import date, datetime
from typing import Any, Dict, List, Optional

from ..entities.activity import Activity
from ..entities.church import Church
from ..entities.event import Event
from ..entities.member import Member
from ..entities.user import User


class IChurchRepository(ABC):
    """Church repository interface."""

    @abstractmethod
    async def create(self, church: Church) -> Church:
        """Create a new church."""
        pass

    @abstractmethod
    async def get_by_id(self, church_id: int) -> Optional[Church]:
        """Get church by ID."""
        pass

    @abstractmethod
    async def get_by_name(self, name: str) -> Optional[Church]:
        """Get church by name."""
        pass

    @abstractmethod
    async def get_all(self, skip: int = 0, limit: int = 100) -> List[Church]:
        """Get all churches with pagination."""
        pass

    @abstractmethod
    async def update(self, church: Church) -> Church:
        """Update existing church."""
        pass

    @abstractmethod
    async def delete(self, church_id: int) -> bool:
        """Delete church by ID."""
        pass

    @abstractmethod
    async def search(self, query: str) -> List[Church]:
        """Search churches by name or location."""
        pass


class IUserRepository(ABC):
    """User repository interface."""

    @abstractmethod
    async def create(self, user: User) -> User:
        """Create a new user."""
        pass

    @abstractmethod
    async def get_by_id(self, user_id: int) -> Optional[User]:
        """Get user by ID."""
        pass

    @abstractmethod
    async def get_by_username(self, username: str) -> Optional[User]:
        """Get user by username."""
        pass

    @abstractmethod
    async def get_by_email(self, email: str) -> Optional[User]:
        """Get user by email."""
        pass

    @abstractmethod
    async def get_by_church(
        self, church_id: int, skip: int = 0, limit: int = 100
    ) -> List[User]:
        """Get users by church with pagination."""
        pass

    @abstractmethod
    async def update(self, user: User) -> User:
        """Update existing user."""
        pass

    @abstractmethod
    async def delete(self, user_id: int) -> bool:
        """Delete user by ID."""
        pass

    @abstractmethod
    async def get_by_password_reset_token(self, token: str) -> Optional[User]:
        """Get user by password reset token."""
        pass


class IMemberRepository(ABC):
    """Member repository interface."""

    @abstractmethod
    async def create(self, member: Member) -> Member:
        """Create a new member."""
        pass

    @abstractmethod
    async def get_by_id(self, member_id: int) -> Optional[Member]:
        """Get member by ID."""
        pass

    @abstractmethod
    async def get_by_church(
        self, church_id: int, skip: int = 0, limit: int = 100
    ) -> List[Member]:
        """Get members by church with pagination."""
        pass

    @abstractmethod
    async def get_by_email(self, email: str) -> Optional[Member]:
        """Get member by email."""
        pass

    @abstractmethod
    async def update(self, member: Member) -> Member:
        """Update existing member."""
        pass

    @abstractmethod
    async def delete(self, member_id: int) -> bool:
        """Delete member by ID."""
        pass

    @abstractmethod
    async def search(self, church_id: int, query: str) -> List[Member]:
        """Search members by name or email within a church."""
        pass

    @abstractmethod
    async def get_by_status(self, church_id: int, status: str) -> List[Member]:
        """Get members by status within a church."""
        pass

    @abstractmethod
    async def get_statistics(self, church_id: int) -> Dict[str, Any]:
        """Get member statistics for a church."""
        pass


class IEventRepository(ABC):
    """Event repository interface."""

    @abstractmethod
    async def create(self, event: Event) -> Event:
        """Create a new event."""
        pass

    @abstractmethod
    async def get_by_id(self, event_id: int) -> Optional[Event]:
        """Get event by ID."""
        pass

    @abstractmethod
    async def get_by_church(
        self, church_id: int, skip: int = 0, limit: int = 100
    ) -> List[Event]:
        """Get events by church with pagination."""
        pass

    @abstractmethod
    async def get_upcoming(self, church_id: int, limit: int = 10) -> List[Event]:
        """Get upcoming events for a church."""
        pass

    @abstractmethod
    async def get_by_date_range(
        self, church_id: int, start_date: date, end_date: date
    ) -> List[Event]:
        """Get events within a date range."""
        pass

    @abstractmethod
    async def update(self, event: Event) -> Event:
        """Update existing event."""
        pass

    @abstractmethod
    async def delete(self, event_id: int) -> bool:
        """Delete event by ID."""
        pass

    @abstractmethod
    async def search(self, church_id: int, query: str) -> List[Event]:
        """Search events by title or description within a church."""
        pass

    @abstractmethod
    async def get_by_type(self, church_id: int, event_type: str) -> List[Event]:
        """Get events by type within a church."""
        pass


class IActivityRepository(ABC):
    """Activity repository interface."""

    @abstractmethod
    async def create(self, activity: Activity) -> Activity:
        """Create a new activity."""
        pass

    @abstractmethod
    async def get_by_id(self, activity_id: int) -> Optional[Activity]:
        """Get activity by ID."""
        pass

    @abstractmethod
    async def get_by_member(
        self, member_id: int, skip: int = 0, limit: int = 100
    ) -> List[Activity]:
        """Get activities by member with pagination."""
        pass

    @abstractmethod
    async def get_by_event(self, event_id: int) -> List[Activity]:
        """Get activities by event."""
        pass

    @abstractmethod
    async def get_by_church(
        self, church_id: int, skip: int = 0, limit: int = 100
    ) -> List[Activity]:
        """Get activities by church with pagination."""
        pass

    @abstractmethod
    async def get_by_date_range(
        self, church_id: int, start_date: date, end_date: date
    ) -> List[Activity]:
        """Get activities within a date range."""
        pass

    @abstractmethod
    async def update(self, activity: Activity) -> Activity:
        """Update existing activity."""
        pass

    @abstractmethod
    async def delete(self, activity_id: int) -> bool:
        """Delete activity by ID."""
        pass

    @abstractmethod
    async def get_by_type(self, church_id: int, activity_type: str) -> List[Activity]:
        """Get activities by type within a church."""
        pass

    @abstractmethod
    async def get_member_statistics(self, member_id: int) -> Dict[str, Any]:
        """Get activity statistics for a member."""
        pass
