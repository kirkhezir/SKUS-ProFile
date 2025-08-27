"""
Event domain entity.
Represents church events and activities.
"""

from dataclasses import dataclass
from datetime import datetime, date, time
from typing import Optional, List
from enum import Enum


class EventType(Enum):
    """Event type classification."""

    WORSHIP_SERVICE = "WORSHIP_SERVICE"
    BIBLE_STUDY = "BIBLE_STUDY"
    PRAYER_MEETING = "PRAYER_MEETING"
    FELLOWSHIP = "FELLOWSHIP"
    OUTREACH = "OUTREACH"
    CONFERENCE = "CONFERENCE"
    WORKSHOP = "WORKSHOP"
    YOUTH_EVENT = "YOUTH_EVENT"
    CHILDREN_EVENT = "CHILDREN_EVENT"
    SPECIAL_EVENT = "SPECIAL_EVENT"
    OTHER = "OTHER"


class EventStatus(Enum):
    """Event status."""

    PLANNED = "PLANNED"
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    POSTPONED = "POSTPONED"


class RecurrenceType(Enum):
    """Event recurrence patterns."""

    NONE = "NONE"
    DAILY = "DAILY"
    WEEKLY = "WEEKLY"
    MONTHLY = "MONTHLY"
    YEARLY = "YEARLY"


@dataclass
class Event:
    """
    Event domain entity.

    Represents church events with scheduling, attendance tracking,
    and organizational details.
    """

    id: Optional[int]
    church_id: int
    title: str
    description: Optional[str] = None
    event_type: EventType = EventType.OTHER
    start_datetime: Optional[datetime] = None
    end_datetime: Optional[datetime] = None
    location: Optional[str] = None
    max_capacity: Optional[int] = None
    registration_required: bool = False
    registration_deadline: Optional[datetime] = None
    cost: Optional[float] = None
    organizer_name: Optional[str] = None
    organizer_contact: Optional[str] = None
    status: EventStatus = EventStatus.PLANNED
    is_public: bool = True
    recurrence_type: RecurrenceType = RecurrenceType.NONE
    recurrence_end_date: Optional[date] = None
    notes: Optional[str] = None
    image_url: Optional[str] = None
    created_by: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    def __post_init__(self):
        """Validate event data after initialization."""
        if not self.title or not self.title.strip():
            raise ValueError("Event title is required")

        if not self.church_id:
            raise ValueError("Church ID is required")

        # Validate datetime relationships
        if self.start_datetime and self.end_datetime:
            if self.end_datetime <= self.start_datetime:
                raise ValueError("End datetime must be after start datetime")

        # Validate registration deadline
        if self.registration_deadline and self.start_datetime:
            if self.registration_deadline >= self.start_datetime:
                raise ValueError("Registration deadline must be before event start")

        # Validate capacity
        if self.max_capacity is not None and self.max_capacity < 0:
            raise ValueError("Maximum capacity cannot be negative")

        # Validate cost
        if self.cost is not None and self.cost < 0:
            raise ValueError("Event cost cannot be negative")

        # Validate recurrence
        if self.recurrence_type != RecurrenceType.NONE and not self.recurrence_end_date:
            raise ValueError("Recurrence end date is required for recurring events")

        if self.recurrence_end_date and self.start_datetime:
            if self.recurrence_end_date <= self.start_datetime.date():
                raise ValueError("Recurrence end date must be after event start date")

        # Normalize fields
        self.title = self.title.strip()
        if self.description:
            self.description = self.description.strip()
        if self.location:
            self.location = self.location.strip()
        if self.organizer_name:
            self.organizer_name = self.organizer_name.strip()

    @property
    def is_new(self) -> bool:
        """Check if this is a new event (not yet persisted)."""
        return self.id is None

    @property
    def duration_hours(self) -> Optional[float]:
        """Calculate event duration in hours."""
        if not self.start_datetime or not self.end_datetime:
            return None

        duration = self.end_datetime - self.start_datetime
        return round(duration.total_seconds() / 3600, 2)

    @property
    def is_past(self) -> bool:
        """Check if event is in the past."""
        if not self.end_datetime:
            return False
        return self.end_datetime < datetime.now()

    @property
    def is_upcoming(self) -> bool:
        """Check if event is upcoming."""
        if not self.start_datetime:
            return False
        return self.start_datetime > datetime.now()

    @property
    def is_ongoing(self) -> bool:
        """Check if event is currently ongoing."""
        if not self.start_datetime or not self.end_datetime:
            return False
        now = datetime.now()
        return self.start_datetime <= now <= self.end_datetime

    @property
    def is_full_day(self) -> bool:
        """Check if event is a full day event."""
        if not self.start_datetime or not self.end_datetime:
            return False

        # Check if it starts at midnight and ends at midnight
        start_time = self.start_datetime.time()
        end_time = self.end_datetime.time()

        return (
            start_time == time(0, 0)
            and end_time == time(0, 0)
            and self.end_datetime.date() > self.start_datetime.date()
        )

    @property
    def registration_open(self) -> bool:
        """Check if registration is open."""
        if not self.registration_required:
            return False

        if self.registration_deadline:
            return datetime.now() < self.registration_deadline

        return self.is_upcoming

    @property
    def is_free(self) -> bool:
        """Check if event is free."""
        return self.cost is None or self.cost == 0

    @property
    def is_recurring(self) -> bool:
        """Check if event is recurring."""
        return self.recurrence_type != RecurrenceType.NONE

    def activate(self) -> None:
        """Activate the event (mark as active)."""
        self.status = EventStatus.ACTIVE

    def complete(self) -> None:
        """Mark event as completed."""
        self.status = EventStatus.COMPLETED

    def cancel(self) -> None:
        """Cancel the event."""
        self.status = EventStatus.CANCELLED

    def postpone(self) -> None:
        """Postpone the event."""
        self.status = EventStatus.POSTPONED

    def reschedule(self, new_start: datetime, new_end: datetime) -> None:
        """
        Reschedule the event to new date/time.

        Args:
            new_start: New start datetime
            new_end: New end datetime

        Raises:
            ValueError: If new times are invalid
        """
        if new_end <= new_start:
            raise ValueError("End datetime must be after start datetime")

        self.start_datetime = new_start
        self.end_datetime = new_end

        # Reset status to planned if it was postponed
        if self.status == EventStatus.POSTPONED:
            self.status = EventStatus.PLANNED

    def update_capacity(self, new_capacity: Optional[int]) -> None:
        """
        Update event capacity.

        Args:
            new_capacity: New maximum capacity (None for unlimited)

        Raises:
            ValueError: If capacity is negative
        """
        if new_capacity is not None and new_capacity < 0:
            raise ValueError("Capacity cannot be negative")

        self.max_capacity = new_capacity

    def set_registration_settings(
        self, required: bool, deadline: Optional[datetime] = None
    ) -> None:
        """
        Update registration settings.

        Args:
            required: Whether registration is required
            deadline: Registration deadline (if required)
        """
        self.registration_required = required

        if required and deadline:
            if self.start_datetime and deadline >= self.start_datetime:
                raise ValueError("Registration deadline must be before event start")
            self.registration_deadline = deadline
        else:
            self.registration_deadline = None

    def set_cost(self, cost: Optional[float]) -> None:
        """
        Set event cost.

        Args:
            cost: Event cost (None or 0 for free)

        Raises:
            ValueError: If cost is negative
        """
        if cost is not None and cost < 0:
            raise ValueError("Cost cannot be negative")

        self.cost = cost

    def set_recurrence(
        self, recurrence_type: RecurrenceType, end_date: Optional[date] = None
    ) -> None:
        """
        Set event recurrence pattern.

        Args:
            recurrence_type: Type of recurrence
            end_date: End date for recurrence (required if not NONE)

        Raises:
            ValueError: If recurrence settings are invalid
        """
        if recurrence_type != RecurrenceType.NONE and not end_date:
            raise ValueError("Recurrence end date is required for recurring events")

        if end_date and self.start_datetime:
            if end_date <= self.start_datetime.date():
                raise ValueError("Recurrence end date must be after event start date")

        self.recurrence_type = recurrence_type
        self.recurrence_end_date = end_date

    def get_time_until_start(self) -> Optional[str]:
        """
        Get human-readable time until event starts.

        Returns:
            String representation of time until start
        """
        if not self.start_datetime or self.is_past:
            return None

        delta = self.start_datetime - datetime.now()
        days = delta.days
        hours, remainder = divmod(delta.seconds, 3600)

        if days > 0:
            return f"{days} day{'s' if days != 1 else ''}"
        elif hours > 0:
            return f"{hours} hour{'s' if hours != 1 else ''}"
        else:
            minutes = remainder // 60
            return f"{minutes} minute{'s' if minutes != 1 else ''}"

    def is_suitable_for_age_group(self, age: int) -> bool:
        """
        Check if event is suitable for a specific age group.

        Args:
            age: Age to check

        Returns:
            True if suitable, False otherwise
        """
        if self.event_type == EventType.CHILDREN_EVENT:
            return age < 13
        elif self.event_type == EventType.YOUTH_EVENT:
            return 13 <= age < 18
        else:
            # Most events are suitable for all ages
            return True

    def __str__(self) -> str:
        """String representation of the event."""
        return (
            f"Event(id={self.id}, title='{self.title}', status='{self.status.value}')"
        )

    def __eq__(self, other) -> bool:
        """Check equality based on event ID."""
        if not isinstance(other, Event):
            return False
        if self.id is None or other.id is None:
            return False
        return self.id == other.id

    def __hash__(self) -> int:
        """Hash based on event ID."""
        return (
            hash(self.id)
            if self.id
            else hash((self.title, self.church_id, self.start_datetime))
        )
