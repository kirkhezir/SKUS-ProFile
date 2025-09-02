"""
Domain services.
Contains business logic that doesn't belong to any single entity.
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import date, datetime
from typing import Any, Dict, List, Optional

from ..entities.activity import Activity, ActivityType
from ..entities.church import Church
from ..entities.event import Event, EventStatus
from ..entities.member import Member, MembershipStatus
from ..entities.user import User, UserRole
from ..repositories.interfaces import (
    IActivityRepository,
    IChurchRepository,
    IEventRepository,
    IMemberRepository,
    IUserRepository,
)


@dataclass
class MembershipStats:
    """Member statistics data structure."""

    total_members: int
    active_members: int
    inactive_members: int
    new_this_month: int
    baptized_members: int
    avg_age: float
    age_groups: Dict[str, int]
    gender_distribution: Dict[str, int]


@dataclass
class EventStats:
    """Event statistics data structure."""

    total_events: int
    upcoming_events: int
    completed_events: int
    cancelled_events: int
    avg_attendance: float
    popular_event_types: Dict[str, int]


@dataclass
class ActivityStats:
    """Activity statistics data structure."""

    total_activities: int
    this_month_activities: int
    member_participation_rate: float
    popular_activity_types: Dict[str, int]
    top_engaged_members: List[Dict[str, Any]]


class IAuthenticationService(ABC):
    """Authentication service interface."""

    @abstractmethod
    async def authenticate_user(self, username: str, password: str) -> Optional[User]:
        """Authenticate user with username/password."""
        pass

    @abstractmethod
    async def create_access_token(self, user: User) -> str:
        """Create JWT access token for user."""
        pass

    @abstractmethod
    async def verify_token(self, token: str) -> Optional[User]:
        """Verify JWT token and return user."""
        pass

    @abstractmethod
    async def hash_password(self, password: str) -> str:
        """Hash password for storage."""
        pass

    @abstractmethod
    async def verify_password(self, password: str, hashed: str) -> bool:
        """Verify password against hash."""
        pass


class IEmailService(ABC):
    """Email service interface."""

    @abstractmethod
    async def send_welcome_email(self, user: User) -> bool:
        """Send welcome email to new user."""
        pass

    @abstractmethod
    async def send_password_reset_email(self, user: User, reset_token: str) -> bool:
        """Send password reset email."""
        pass

    @abstractmethod
    async def send_event_notification(
        self, event: Event, members: List[Member]
    ) -> bool:
        """Send event notification to members."""
        pass


class MembershipService:
    """Service for member-related business logic."""

    def __init__(
        self,
        member_repository: IMemberRepository,
        activity_repository: IActivityRepository,
        email_service: IEmailService,
    ):
        self.member_repository = member_repository
        self.activity_repository = activity_repository
        self.email_service = email_service

    async def register_new_member(self, member: Member, recorded_by: int) -> Member:
        """
        Register a new church member.

        Args:
            member: Member entity to register
            recorded_by: User ID who is registering the member

        Returns:
            Registered member
        """
        # Validate member data
        if not member.is_new:
            raise ValueError("Member already exists")

        # Check for duplicate email in the same church
        if member.email:
            existing = await self.member_repository.get_by_email(member.email)
            if existing and existing.church_id == member.church_id:
                raise ValueError("Member with this email already exists in the church")

        # Set membership date if not provided
        if not member.membership_date:
            member.membership_date = date.today()

        # Create member
        created_member = await self.member_repository.create(member)

        # Record membership activity
        activity = Activity(
            id=None,
            member_id=created_member.id,
            church_id=created_member.church_id,
            activity_type=ActivityType.MEMBERSHIP_JOIN,
            title=f"Joined {created_member.full_name}",
            description="New member registration",
            activity_date=datetime.now(),
            recorded_by=recorded_by,
        )
        await self.activity_repository.create(activity)

        return created_member

    async def transfer_member(
        self, member_id: int, to_church_id: int, recorded_by: int
    ) -> Member:
        """
        Transfer member to another church.

        Args:
            member_id: ID of member to transfer
            to_church_id: Destination church ID
            recorded_by: User ID performing the transfer

        Returns:
            Updated member
        """
        member = await self.member_repository.get_by_id(member_id)
        if not member:
            raise ValueError("Member not found")

        old_church_id = member.church_id

        # Update member's church
        member.church_id = to_church_id
        member.transfer()

        updated_member = await self.member_repository.update(member)

        # Record transfer activity
        activity = Activity(
            id=None,
            member_id=member_id,
            church_id=old_church_id,
            activity_type=ActivityType.MEMBERSHIP_TRANSFER,
            title=f"Transferred to Church {to_church_id}",
            description="Member transferred to another church",
            activity_date=datetime.now(),
            recorded_by=recorded_by,
        )
        await self.activity_repository.create(activity)

        return updated_member

    async def record_baptism(
        self,
        member_id: int,
        baptism_date: date,
        recorded_by: int,
        notes: Optional[str] = None,
    ) -> Activity:
        """
        Record member baptism.

        Args:
            member_id: ID of member being baptized
            baptism_date: Date of baptism
            recorded_by: User ID recording the baptism
            notes: Optional notes about the baptism

        Returns:
            Created activity record
        """
        member = await self.member_repository.get_by_id(member_id)
        if not member:
            raise ValueError("Member not found")

        # Update member's baptism date
        member.set_baptism_date(baptism_date)
        await self.member_repository.update(member)

        # Record baptism activity
        activity = Activity(
            id=None,
            member_id=member_id,
            church_id=member.church_id,
            activity_type=ActivityType.BAPTISM,
            title=f"Baptism of {member.full_name}",
            description="Member baptism ceremony",
            activity_date=datetime.combine(baptism_date, datetime.min.time()),
            notes=notes,
            points=10,  # Baptism is a significant milestone
            recorded_by=recorded_by,
        )

        return await self.activity_repository.create(activity)

    async def get_membership_statistics(self, church_id: int) -> MembershipStats:
        """
        Get comprehensive membership statistics for a church.

        Args:
            church_id: Church ID to get statistics for

        Returns:
            Membership statistics
        """
        members = await self.member_repository.get_by_church(
            church_id, skip=0, limit=10000
        )

        total_members = len(members)
        active_members = sum(1 for m in members if m.is_active)
        inactive_members = total_members - active_members

        # New members this month
        current_month = date.today().replace(day=1)
        new_this_month = sum(
            1
            for m in members
            if m.membership_date and m.membership_date >= current_month
        )

        # Baptized members
        baptized_members = sum(1 for m in members if m.is_baptized)

        # Age statistics
        ages = [m.age for m in members if m.age is not None]
        avg_age = sum(ages) / len(ages) if ages else 0

        # Age groups
        age_groups = {
            "Child (0-12)": 0,
            "Youth (13-17)": 0,
            "Young Adult (18-29)": 0,
            "Adult (30-49)": 0,
            "Middle Age (50-64)": 0,
            "Senior (65+)": 0,
        }

        for member in members:
            age_group = member.get_age_group()
            if age_group in [
                "Child",
                "Youth",
                "Young Adult",
                "Adult",
                "Middle Age",
                "Senior",
            ]:
                age_groups[f"{age_group} ({self._get_age_range(age_group)})"] += 1

        # Gender distribution
        gender_distribution = {}
        for member in members:
            gender = member.gender.value if member.gender else "Unknown"
            gender_distribution[gender] = gender_distribution.get(gender, 0) + 1

        return MembershipStats(
            total_members=total_members,
            active_members=active_members,
            inactive_members=inactive_members,
            new_this_month=new_this_month,
            baptized_members=baptized_members,
            avg_age=round(avg_age, 1),
            age_groups=age_groups,
            gender_distribution=gender_distribution,
        )

    def _get_age_range(self, age_group: str) -> str:
        """Get age range string for age group."""
        ranges = {
            "Child": "0-12",
            "Youth": "13-17",
            "Young Adult": "18-29",
            "Adult": "30-49",
            "Middle Age": "50-64",
            "Senior": "65+",
        }
        return ranges.get(age_group, "")


class EventService:
    """Service for event-related business logic."""

    def __init__(
        self,
        event_repository: IEventRepository,
        activity_repository: IActivityRepository,
        member_repository: IMemberRepository,
        email_service: IEmailService,
    ):
        self.event_repository = event_repository
        self.activity_repository = activity_repository
        self.member_repository = member_repository
        self.email_service = email_service

    async def create_event(self, event: Event, created_by: int) -> Event:
        """
        Create a new event.

        Args:
            event: Event entity to create
            created_by: User ID creating the event

        Returns:
            Created event
        """
        if not event.is_new:
            raise ValueError("Event already exists")

        # Set creator
        event.created_by = created_by

        # Create event
        created_event = await self.event_repository.create(event)

        return created_event

    async def record_attendance(
        self, event_id: int, member_ids: List[int], recorded_by: int
    ) -> List[Activity]:
        """
        Record attendance for an event.

        Args:
            event_id: Event ID
            member_ids: List of member IDs who attended
            recorded_by: User ID recording attendance

        Returns:
            List of created activity records
        """
        event = await self.event_repository.get_by_id(event_id)
        if not event:
            raise ValueError("Event not found")

        activities = []
        for member_id in member_ids:
            member = await self.member_repository.get_by_id(member_id)
            if not member:
                continue

            activity = Activity(
                id=None,
                member_id=member_id,
                church_id=event.church_id,
                activity_type=ActivityType.EVENT_ATTENDANCE,
                title=event.title,
                description=f"Attended {event.title}",
                event_id=event_id,
                activity_date=event.start_datetime,
                points=2,  # Standard attendance points
                recorded_by=recorded_by,
            )

            created_activity = await self.activity_repository.create(activity)
            activities.append(created_activity)

        return activities

    async def get_event_statistics(self, church_id: int) -> EventStats:
        """
        Get event statistics for a church.

        Args:
            church_id: Church ID to get statistics for

        Returns:
            Event statistics
        """
        events = await self.event_repository.get_by_church(
            church_id, skip=0, limit=10000
        )

        total_events = len(events)
        upcoming_events = sum(1 for e in events if e.is_upcoming)
        completed_events = sum(1 for e in events if e.status == EventStatus.COMPLETED)
        cancelled_events = sum(1 for e in events if e.status == EventStatus.CANCELLED)

        # Calculate average attendance
        total_attendance = 0
        events_with_attendance = 0

        for event in events:
            if event.status == EventStatus.COMPLETED:
                activities = await self.activity_repository.get_by_event(event.id)
                attendance_activities = [
                    a
                    for a in activities
                    if a.activity_type == ActivityType.EVENT_ATTENDANCE
                ]
                if attendance_activities:
                    total_attendance += len(attendance_activities)
                    events_with_attendance += 1

        avg_attendance = (
            total_attendance / events_with_attendance
            if events_with_attendance > 0
            else 0
        )

        # Popular event types
        popular_event_types = {}
        for event in events:
            event_type = event.event_type.value
            popular_event_types[event_type] = popular_event_types.get(event_type, 0) + 1

        return EventStats(
            total_events=total_events,
            upcoming_events=upcoming_events,
            completed_events=completed_events,
            cancelled_events=cancelled_events,
            avg_attendance=round(avg_attendance, 1),
            popular_event_types=popular_event_types,
        )


class AnalyticsService:
    """Service for analytics and reporting."""

    def __init__(
        self,
        member_repository: IMemberRepository,
        event_repository: IEventRepository,
        activity_repository: IActivityRepository,
    ):
        self.member_repository = member_repository
        self.event_repository = event_repository
        self.activity_repository = activity_repository

    async def get_engagement_report(self, church_id: int) -> Dict[str, Any]:
        """
        Generate member engagement report.

        Args:
            church_id: Church ID to analyze

        Returns:
            Engagement report data
        """
        # Get recent activities (last 3 months)
        end_date = date.today()
        start_date = date(end_date.year, end_date.month - 3, 1)

        activities = await self.activity_repository.get_by_date_range(
            church_id, start_date, end_date
        )

        # Calculate member engagement scores
        member_scores = {}
        for activity in activities:
            if activity.member_id not in member_scores:
                member_scores[activity.member_id] = 0
            member_scores[activity.member_id] += activity.calculate_engagement_score()

        # Get top engaged members
        top_members = sorted(member_scores.items(), key=lambda x: x[1], reverse=True)[
            :10
        ]

        # Get member details for top engaged
        top_engaged_members = []
        for member_id, score in top_members:
            member = await self.member_repository.get_by_id(member_id)
            if member:
                top_engaged_members.append(
                    {
                        "member_id": member_id,
                        "name": member.full_name,
                        "score": score,
                        "activities_count": len(
                            [a for a in activities if a.member_id == member_id]
                        ),
                    }
                )

        # Calculate participation rate
        total_members = len(await self.member_repository.get_by_church(church_id))
        active_members = len(member_scores)
        participation_rate = (
            (active_members / total_members * 100) if total_members > 0 else 0
        )

        return {
            "period": f"{start_date} to {end_date}",
            "total_activities": len(activities),
            "participating_members": active_members,
            "total_members": total_members,
            "participation_rate": round(participation_rate, 1),
            "top_engaged_members": top_engaged_members,
            "avg_engagement_score": (
                round(sum(member_scores.values()) / len(member_scores), 1)
                if member_scores
                else 0
            ),
        }
