"""
Event management use cases.
Handles event creation, scheduling, attendance tracking, and analytics.
"""

from datetime import date, datetime
from typing import Any, Dict, List, Optional

from ....domain.entities.event import Event
from ....domain.entities.member import Member
from ....domain.repositories.interfaces import (
    IActivityRepository,
    IChurchRepository,
    IEventRepository,
    IMemberRepository,
)
from ....domain.services.business_services import EventService
from ...common import (
    ApplicationError,
    BusinessRuleViolationError,
    NotFoundError,
    ValidationError,
)
from ...dtos.common_dtos import ErrorResponse, SuccessResponse


class CreateEventUseCase:
    """Use case for creating a new event."""

    def __init__(
        self,
        event_repository: IEventRepository,
        church_repository: IChurchRepository,
        event_service: EventService,
    ):
        self.event_repository = event_repository
        self.church_repository = church_repository
        self.event_service = event_service

    async def execute(
        self,
        title: str,
        description: str,
        event_date: datetime,
        church_id: int,
        created_by: int,
        location: Optional[str] = None,
        max_attendees: Optional[int] = None,
        registration_required: bool = False,
        registration_deadline: Optional[datetime] = None,
    ) -> Event:
        """
        Create a new event.

        Args:
            title: Event title
            description: Event description
            event_date: Date and time of the event
            church_id: ID of the organizing church
            created_by: ID of user creating the event
            location: Event location
            max_attendees: Maximum number of attendees
            registration_required: Whether registration is required
            registration_deadline: Deadline for registration

        Returns:
            Created event entity

        Raises:
            NotFoundError: If church doesn't exist
            ValidationError: If event data is invalid
            BusinessRuleViolationError: If business rules are violated
        """
        # Verify church exists
        church = await self.church_repository.find_by_id(church_id)
        if not church:
            raise NotFoundError(
                "Church not found", resource_type="Church", resource_id=church_id
            )

        # Validate event date is in the future
        if event_date <= datetime.utcnow():
            raise ValidationError(
                "Event date must be in the future",
                field_errors={"event_date": ["Event date must be in the future"]},
            )

        # Validate registration deadline if provided
        if registration_deadline and registration_deadline >= event_date:
            raise ValidationError(
                "Registration deadline must be before event date",
                field_errors={"registration_deadline": ["Must be before event date"]},
            )

        # Create event entity
        event = Event(
            title=title,
            description=description,
            event_date=event_date,
            church_id=church_id,
            location=location,
            max_attendees=max_attendees,
            registration_required=registration_required,
            registration_deadline=registration_deadline,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )

        # Save event
        created_event = await self.event_repository.create(event)

        return created_event


class UpdateEventUseCase:
    """Use case for updating event information."""

    def __init__(self, event_repository: IEventRepository, event_service: EventService):
        self.event_repository = event_repository
        self.event_service = event_service

    async def execute(
        self,
        event_id: int,
        updated_by: int,
        title: Optional[str] = None,
        description: Optional[str] = None,
        event_date: Optional[datetime] = None,
        location: Optional[str] = None,
        max_attendees: Optional[int] = None,
        registration_required: Optional[bool] = None,
        registration_deadline: Optional[datetime] = None,
    ) -> Event:
        """
        Update event information.

        Args:
            event_id: ID of event to update
            updated_by: ID of user making the update
            title: New event title
            description: New event description
            event_date: New event date
            location: New event location
            max_attendees: New maximum attendees
            registration_required: New registration requirement
            registration_deadline: New registration deadline

        Returns:
            Updated event entity

        Raises:
            NotFoundError: If event doesn't exist
            ValidationError: If update data is invalid
            BusinessRuleViolationError: If update violates business rules
        """
        # Get existing event
        event = await self.event_repository.find_by_id(event_id)
        if not event:
            raise NotFoundError(
                "Event not found", resource_type="Event", resource_id=event_id
            )

        # Check if event has already started
        if event.event_date <= datetime.utcnow():
            raise BusinessRuleViolationError(
                "Cannot update event that has already started",
                rule_name="event_update_after_start",
            )

        # Validate new event date if provided
        if event_date and event_date <= datetime.utcnow():
            raise ValidationError(
                "Event date must be in the future",
                field_errors={"event_date": ["Event date must be in the future"]},
            )

        # Validate registration deadline if provided
        final_event_date = event_date or event.event_date
        if registration_deadline and registration_deadline >= final_event_date:
            raise ValidationError(
                "Registration deadline must be before event date",
                field_errors={"registration_deadline": ["Must be before event date"]},
            )

        # Update event fields
        if title is not None:
            event.title = title
        if description is not None:
            event.description = description
        if event_date is not None:
            event.event_date = event_date
        if location is not None:
            event.location = location
        if max_attendees is not None:
            event.max_attendees = max_attendees
        if registration_required is not None:
            event.registration_required = registration_required
        if registration_deadline is not None:
            event.registration_deadline = registration_deadline

        event.updated_at = datetime.utcnow()

        # Save updated event
        updated_event = await self.event_repository.update(event)

        return updated_event


class GetEventUseCase:
    """Use case for retrieving event information."""

    def __init__(self, event_repository: IEventRepository):
        self.event_repository = event_repository

    async def execute(self, event_id: int) -> Event:
        """
        Get event by ID.

        Args:
            event_id: ID of event to retrieve

        Returns:
            Event entity

        Raises:
            NotFoundError: If event doesn't exist
        """
        event = await self.event_repository.find_by_id(event_id)
        if not event:
            raise NotFoundError(
                "Event not found", resource_type="Event", resource_id=event_id
            )

        return event


class ListEventsUseCase:
    """Use case for listing events with filtering."""

    def __init__(self, event_repository: IEventRepository):
        self.event_repository = event_repository

    async def execute(
        self,
        church_id: Optional[int] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        upcoming_only: bool = True,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Event]:
        """
        List events with optional filtering.

        Args:
            church_id: Filter by church
            start_date: Filter events from this date
            end_date: Filter events until this date
            upcoming_only: Show only upcoming events
            skip: Number of records to skip
            limit: Maximum number of records to return

        Returns:
            List of event entities
        """
        events = await self.event_repository.find_all(
            church_id=church_id,
            start_date=start_date,
            end_date=end_date,
            upcoming_only=upcoming_only,
            skip=skip,
            limit=limit,
        )

        return events


class RegisterForEventUseCase:
    """Use case for member event registration."""

    def __init__(
        self,
        event_repository: IEventRepository,
        member_repository: IMemberRepository,
        event_service: EventService,
    ):
        self.event_repository = event_repository
        self.member_repository = member_repository
        self.event_service = event_service

    async def execute(self, event_id: int, member_id: int, registered_by: int) -> bool:
        """
        Register a member for an event.

        Args:
            event_id: ID of the event
            member_id: ID of the member
            registered_by: ID of user performing registration

        Returns:
            True if registration was successful

        Raises:
            NotFoundError: If event or member doesn't exist
            BusinessRuleViolationError: If registration is not allowed
        """
        # Get event
        event = await self.event_repository.find_by_id(event_id)
        if not event:
            raise NotFoundError(
                "Event not found", resource_type="Event", resource_id=event_id
            )

        # Get member
        member = await self.member_repository.find_by_id(member_id)
        if not member:
            raise NotFoundError(
                "Member not found", resource_type="Member", resource_id=member_id
            )

        # Use domain service for registration logic
        success = await self.event_service.register_member_for_event(
            event=event, member=member, registered_by=registered_by
        )

        return success


class RecordEventAttendanceUseCase:
    """Use case for recording event attendance."""

    def __init__(
        self,
        event_repository: IEventRepository,
        member_repository: IMemberRepository,
        activity_repository: IActivityRepository,
        event_service: EventService,
    ):
        self.event_repository = event_repository
        self.member_repository = member_repository
        self.activity_repository = activity_repository
        self.event_service = event_service

    async def execute(
        self, event_id: int, member_ids: List[int], recorded_by: int
    ) -> Dict[str, Any]:
        """
        Record attendance for an event.

        Args:
            event_id: ID of the event
            member_ids: List of member IDs who attended
            recorded_by: ID of user recording attendance

        Returns:
            Dictionary with attendance recording results

        Raises:
            NotFoundError: If event doesn't exist
        """
        # Get event
        event = await self.event_repository.find_by_id(event_id)
        if not event:
            raise NotFoundError(
                "Event not found", resource_type="Event", resource_id=event_id
            )

        # Get members
        members = []
        not_found_members = []

        for member_id in member_ids:
            member = await self.member_repository.find_by_id(member_id)
            if member:
                members.append(member)
            else:
                not_found_members.append(member_id)

        # Record attendance using domain service
        attendance_results = await self.event_service.record_event_attendance(
            event=event, attendees=members, recorded_by=recorded_by
        )

        return {
            "event_id": event_id,
            "recorded_attendance": len(members),
            "not_found_members": not_found_members,
            "attendance_results": attendance_results,
        }


class GetEventAttendanceUseCase:
    """Use case for retrieving event attendance."""

    def __init__(
        self,
        event_repository: IEventRepository,
        activity_repository: IActivityRepository,
    ):
        self.event_repository = event_repository
        self.activity_repository = activity_repository

    async def execute(self, event_id: int) -> Dict[str, Any]:
        """
        Get attendance information for an event.

        Args:
            event_id: ID of the event

        Returns:
            Dictionary with attendance information

        Raises:
            NotFoundError: If event doesn't exist
        """
        # Get event
        event = await self.event_repository.find_by_id(event_id)
        if not event:
            raise NotFoundError(
                "Event not found", resource_type="Event", resource_id=event_id
            )

        # Get attendance activities
        attendance_activities = await self.activity_repository.find_by_event_id(
            event_id=event_id, activity_type="event_attendance"
        )

        # Get registration activities
        registration_activities = await self.activity_repository.find_by_event_id(
            event_id=event_id, activity_type="event_registration"
        )

        return {
            "event": event,
            "total_registrations": len(registration_activities),
            "total_attendance": len(attendance_activities),
            "registrations": registration_activities,
            "attendance": attendance_activities,
            "attendance_rate": (
                len(attendance_activities) / len(registration_activities) * 100
                if registration_activities
                else 0
            ),
        }


class CancelEventUseCase:
    """Use case for cancelling an event."""

    def __init__(self, event_repository: IEventRepository, event_service: EventService):
        self.event_repository = event_repository
        self.event_service = event_service

    async def execute(
        self, event_id: int, cancellation_reason: str, cancelled_by: int
    ) -> Event:
        """
        Cancel an event.

        Args:
            event_id: ID of event to cancel
            cancellation_reason: Reason for cancellation
            cancelled_by: ID of user cancelling the event

        Returns:
            Updated event entity

        Raises:
            NotFoundError: If event doesn't exist
            BusinessRuleViolationError: If event cannot be cancelled
        """
        # Get event
        event = await self.event_repository.find_by_id(event_id)
        if not event:
            raise NotFoundError(
                "Event not found", resource_type="Event", resource_id=event_id
            )

        # Check if event has already passed
        if event.event_date <= datetime.utcnow():
            raise BusinessRuleViolationError(
                "Cannot cancel event that has already passed",
                rule_name="event_cancellation_after_date",
            )

        # Use domain service for cancellation logic
        cancelled_event = await self.event_service.cancel_event(
            event=event,
            cancellation_reason=cancellation_reason,
            cancelled_by=cancelled_by,
        )

        # Update event in repository
        updated_event = await self.event_repository.update(cancelled_event)

        return updated_event
