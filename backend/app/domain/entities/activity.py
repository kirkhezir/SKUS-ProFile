"""
Activity domain entity.
Represents member activities and event participation tracking.
"""

from dataclasses import dataclass
from datetime import datetime
from typing import Optional
from enum import Enum


class ActivityType(Enum):
    """Activity type classification."""

    EVENT_ATTENDANCE = "EVENT_ATTENDANCE"
    VOLUNTEER_SERVICE = "VOLUNTEER_SERVICE"
    DONATION = "DONATION"
    BAPTISM = "BAPTISM"
    COMMUNION = "COMMUNION"
    MEMBERSHIP_JOIN = "MEMBERSHIP_JOIN"
    MEMBERSHIP_TRANSFER = "MEMBERSHIP_TRANSFER"
    LEADERSHIP_ROLE = "LEADERSHIP_ROLE"
    TRAINING_COMPLETION = "TRAINING_COMPLETION"
    MILESTONE = "MILESTONE"
    OTHER = "OTHER"


class ActivityStatus(Enum):
    """Activity status."""

    COMPLETED = "COMPLETED"
    PENDING = "PENDING"
    CANCELLED = "CANCELLED"


@dataclass
class Activity:
    """
    Activity domain entity.

    Represents member activities, event participation,
    and other significant actions within the church.
    """

    id: Optional[int]
    member_id: int
    church_id: int
    activity_type: ActivityType
    title: str
    description: Optional[str] = None
    event_id: Optional[int] = None
    activity_date: Optional[datetime] = None
    status: ActivityStatus = ActivityStatus.COMPLETED
    points: Optional[int] = None
    notes: Optional[str] = None
    recorded_by: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    def __post_init__(self):
        """Validate activity data after initialization."""
        if not self.title or not self.title.strip():
            raise ValueError("Activity title is required")

        if not self.member_id:
            raise ValueError("Member ID is required")

        if not self.church_id:
            raise ValueError("Church ID is required")

        # Validate activity date
        if self.activity_date and self.activity_date > datetime.now():
            # Allow future dates for pending activities
            if self.status == ActivityStatus.COMPLETED:
                raise ValueError("Completed activities cannot have future dates")

        # Validate points
        if self.points is not None and self.points < 0:
            raise ValueError("Activity points cannot be negative")

        # Validate event-related activities
        if self.activity_type == ActivityType.EVENT_ATTENDANCE and not self.event_id:
            raise ValueError("Event attendance activities must have an event ID")

        # Normalize fields
        self.title = self.title.strip()
        if self.description:
            self.description = self.description.strip()
        if self.notes:
            self.notes = self.notes.strip()

    @property
    def is_new(self) -> bool:
        """Check if this is a new activity (not yet persisted)."""
        return self.id is None

    @property
    def is_completed(self) -> bool:
        """Check if activity is completed."""
        return self.status == ActivityStatus.COMPLETED

    @property
    def is_pending(self) -> bool:
        """Check if activity is pending."""
        return self.status == ActivityStatus.PENDING

    @property
    def is_cancelled(self) -> bool:
        """Check if activity is cancelled."""
        return self.status == ActivityStatus.CANCELLED

    @property
    def is_event_related(self) -> bool:
        """Check if activity is related to an event."""
        return self.event_id is not None

    @property
    def is_milestone(self) -> bool:
        """Check if activity is a milestone."""
        milestone_types = [
            ActivityType.BAPTISM,
            ActivityType.MEMBERSHIP_JOIN,
            ActivityType.LEADERSHIP_ROLE,
            ActivityType.MILESTONE,
        ]
        return self.activity_type in milestone_types

    @property
    def is_service_activity(self) -> bool:
        """Check if activity is a service/volunteer activity."""
        service_types = [ActivityType.VOLUNTEER_SERVICE, ActivityType.LEADERSHIP_ROLE]
        return self.activity_type in service_types

    @property
    def is_recent(self) -> bool:
        """Check if activity occurred in the last 30 days."""
        if not self.activity_date:
            return False

        days_ago = (datetime.now() - self.activity_date).days
        return days_ago <= 30

    def complete(self) -> None:
        """Mark activity as completed."""
        self.status = ActivityStatus.COMPLETED
        if not self.activity_date:
            self.activity_date = datetime.now()

    def cancel(self) -> None:
        """Cancel the activity."""
        self.status = ActivityStatus.CANCELLED

    def set_pending(self) -> None:
        """Set activity as pending."""
        self.status = ActivityStatus.PENDING

    def add_points(self, points: int) -> None:
        """
        Add or update activity points.

        Args:
            points: Points to assign (must be non-negative)

        Raises:
            ValueError: If points are negative
        """
        if points < 0:
            raise ValueError("Activity points cannot be negative")

        self.points = points

    def update_date(self, activity_date: datetime) -> None:
        """
        Update activity date.

        Args:
            activity_date: New activity date

        Raises:
            ValueError: If date is invalid for completed activities
        """
        if self.status == ActivityStatus.COMPLETED and activity_date > datetime.now():
            raise ValueError("Completed activities cannot have future dates")

        self.activity_date = activity_date

    def add_notes(self, notes: str) -> None:
        """
        Add or update activity notes.

        Args:
            notes: Notes to add
        """
        if notes:
            self.notes = notes.strip()
        else:
            self.notes = None

    def get_activity_age_days(self) -> Optional[int]:
        """
        Get the age of the activity in days.

        Returns:
            Number of days since activity date, None if no date
        """
        if not self.activity_date:
            return None

        delta = datetime.now() - self.activity_date
        return delta.days

    def get_display_title(self) -> str:
        """
        Get formatted title for display purposes.

        Returns:
            Formatted title string
        """
        type_labels = {
            ActivityType.EVENT_ATTENDANCE: "Attended",
            ActivityType.VOLUNTEER_SERVICE: "Volunteered for",
            ActivityType.DONATION: "Donated to",
            ActivityType.BAPTISM: "Baptized",
            ActivityType.COMMUNION: "Participated in Communion",
            ActivityType.MEMBERSHIP_JOIN: "Joined as Member",
            ActivityType.MEMBERSHIP_TRANSFER: "Transferred Membership",
            ActivityType.LEADERSHIP_ROLE: "Took Leadership Role",
            ActivityType.TRAINING_COMPLETION: "Completed Training",
            ActivityType.MILESTONE: "Achieved Milestone",
        }

        prefix = type_labels.get(self.activity_type, "")
        if prefix:
            return f"{prefix}: {self.title}"
        return self.title

    def is_valid_for_member_age(self, member_age: Optional[int]) -> bool:
        """
        Check if activity is appropriate for member's age.

        Args:
            member_age: Member's age

        Returns:
            True if appropriate, False otherwise
        """
        if member_age is None:
            return True

        # Age-restricted activities
        if self.activity_type == ActivityType.LEADERSHIP_ROLE:
            return member_age >= 16
        elif self.activity_type == ActivityType.BAPTISM:
            return member_age >= 8  # Typical minimum age for baptism

        return True

    def calculate_engagement_score(self) -> int:
        """
        Calculate engagement score based on activity type and status.

        Returns:
            Engagement score (0-10)
        """
        if self.status != ActivityStatus.COMPLETED:
            return 0

        base_scores = {
            ActivityType.EVENT_ATTENDANCE: 2,
            ActivityType.VOLUNTEER_SERVICE: 5,
            ActivityType.DONATION: 3,
            ActivityType.BAPTISM: 10,
            ActivityType.COMMUNION: 4,
            ActivityType.MEMBERSHIP_JOIN: 8,
            ActivityType.MEMBERSHIP_TRANSFER: 6,
            ActivityType.LEADERSHIP_ROLE: 8,
            ActivityType.TRAINING_COMPLETION: 6,
            ActivityType.MILESTONE: 7,
            ActivityType.OTHER: 1,
        }

        score = base_scores.get(self.activity_type, 1)

        # Bonus points for assigned points
        if self.points:
            score += min(self.points // 10, 3)  # Max 3 bonus points

        return min(score, 10)  # Cap at 10

    def __str__(self) -> str:
        """String representation of the activity."""
        return f"Activity(id={self.id}, type='{self.activity_type.value}', title='{self.title}')"

    def __eq__(self, other) -> bool:
        """Check equality based on activity ID."""
        if not isinstance(other, Activity):
            return False
        if self.id is None or other.id is None:
            return False
        return self.id == other.id

    def __hash__(self) -> int:
        """Hash based on activity ID."""
        return (
            hash(self.id)
            if self.id
            else hash((self.member_id, self.activity_type, self.title))
        )
