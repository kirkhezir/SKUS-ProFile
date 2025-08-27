"""
Activity tracking and analytics use cases.
Handles activity logging, analytics generation, and reporting.
"""

from typing import List, Optional, Dict, Any
from datetime import datetime, date, timedelta
from enum import Enum

from ....domain.entities.activity import Activity
from ....domain.entities.member import Member
from ....domain.repositories.interfaces import (
    IActivityRepository,
    IMemberRepository,
    IChurchRepository,
    IEventRepository,
)
from ....domain.services.business_services import AnalyticsService
from ...dtos.common_dtos import SuccessResponse, ErrorResponse
from ...common import (
    ApplicationError,
    NotFoundError,
    ValidationError,
    BusinessRuleViolationError,
)


class ActivityType(Enum):
    """Types of activities that can be tracked."""

    MEMBER_REGISTRATION = "member_registration"
    MEMBER_UPDATE = "member_update"
    MEMBER_BAPTISM = "member_baptism"
    MEMBER_TRANSFER = "member_transfer"
    EVENT_REGISTRATION = "event_registration"
    EVENT_ATTENDANCE = "event_attendance"
    CHURCH_VISIT = "church_visit"
    DONATION = "donation"
    VOLUNTEER_ACTIVITY = "volunteer_activity"
    SERVICE_ATTENDANCE = "service_attendance"


class LogActivityUseCase:
    """Use case for logging member activities."""

    def __init__(
        self,
        activity_repository: IActivityRepository,
        member_repository: IMemberRepository,
        church_repository: IChurchRepository,
    ):
        self.activity_repository = activity_repository
        self.member_repository = member_repository
        self.church_repository = church_repository

    async def execute(
        self,
        member_id: int,
        activity_type: str,
        description: str,
        church_id: int,
        logged_by: int,
        activity_date: Optional[datetime] = None,
        metadata: Optional[Dict[str, Any]] = None,
        event_id: Optional[int] = None,
    ) -> Activity:
        """
        Log a member activity.

        Args:
            member_id: ID of the member
            activity_type: Type of activity
            description: Activity description
            church_id: ID of the church
            logged_by: ID of user logging the activity
            activity_date: Date of the activity (defaults to now)
            metadata: Additional activity metadata
            event_id: Related event ID (if applicable)

        Returns:
            Created activity entity

        Raises:
            NotFoundError: If member or church doesn't exist
            ValidationError: If activity data is invalid
        """
        # Verify member exists
        member = await self.member_repository.find_by_id(member_id)
        if not member:
            raise NotFoundError(
                "Member not found", resource_type="Member", resource_id=member_id
            )

        # Verify church exists
        church = await self.church_repository.find_by_id(church_id)
        if not church:
            raise NotFoundError(
                "Church not found", resource_type="Church", resource_id=church_id
            )

        # Validate activity type
        try:
            ActivityType(activity_type)
        except ValueError:
            raise ValidationError(
                f"Invalid activity type: {activity_type}",
                field_errors={
                    "activity_type": [
                        f"Must be one of: {[t.value for t in ActivityType]}"
                    ]
                },
            )

        # Create activity entity
        activity = Activity(
            member_id=member_id,
            activity_type=activity_type,
            description=description,
            church_id=church_id,
            activity_date=activity_date or datetime.utcnow(),
            metadata=metadata or {},
            event_id=event_id,
            created_at=datetime.utcnow(),
        )

        # Save activity
        created_activity = await self.activity_repository.create(activity)

        return created_activity


class GetMemberActivitiesUseCase:
    """Use case for retrieving member activities."""

    def __init__(self, activity_repository: IActivityRepository):
        self.activity_repository = activity_repository

    async def execute(
        self,
        member_id: int,
        activity_type: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Activity]:
        """
        Get activities for a specific member.

        Args:
            member_id: ID of the member
            activity_type: Filter by activity type
            start_date: Filter activities from this date
            end_date: Filter activities until this date
            skip: Number of records to skip
            limit: Maximum number of records to return

        Returns:
            List of activity entities
        """
        activities = await self.activity_repository.find_by_member_id(
            member_id=member_id,
            activity_type=activity_type,
            start_date=start_date,
            end_date=end_date,
            skip=skip,
            limit=limit,
        )

        return activities


class GetChurchActivitiesUseCase:
    """Use case for retrieving church activities."""

    def __init__(self, activity_repository: IActivityRepository):
        self.activity_repository = activity_repository

    async def execute(
        self,
        church_id: int,
        activity_type: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Activity]:
        """
        Get activities for a specific church.

        Args:
            church_id: ID of the church
            activity_type: Filter by activity type
            start_date: Filter activities from this date
            end_date: Filter activities until this date
            skip: Number of records to skip
            limit: Maximum number of records to return

        Returns:
            List of activity entities
        """
        activities = await self.activity_repository.find_by_church_id(
            church_id=church_id,
            activity_type=activity_type,
            start_date=start_date,
            end_date=end_date,
            skip=skip,
            limit=limit,
        )

        return activities


class GenerateActivityAnalyticsUseCase:
    """Use case for generating activity analytics."""

    def __init__(
        self,
        activity_repository: IActivityRepository,
        analytics_service: AnalyticsService,
    ):
        self.activity_repository = activity_repository
        self.analytics_service = analytics_service

    async def execute(
        self,
        church_id: Optional[int] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        grouping: str = "daily",
    ) -> Dict[str, Any]:
        """
        Generate activity analytics.

        Args:
            church_id: Filter by church (optional)
            start_date: Analytics period start date
            end_date: Analytics period end date
            grouping: Grouping period (daily, weekly, monthly)

        Returns:
            Dictionary with analytics data
        """
        # Set default date range if not provided
        if not end_date:
            end_date = datetime.utcnow()
        if not start_date:
            start_date = end_date - timedelta(days=30)

        # Get activities for the period
        activities = await self.activity_repository.find_by_church_id(
            church_id=church_id, start_date=start_date, end_date=end_date
        )

        # Generate analytics using domain service
        analytics = await self.analytics_service.generate_activity_analytics(
            activities=activities,
            start_date=start_date,
            end_date=end_date,
            grouping=grouping,
        )

        return analytics


class GenerateMemberEngagementReportUseCase:
    """Use case for generating member engagement reports."""

    def __init__(
        self,
        activity_repository: IActivityRepository,
        member_repository: IMemberRepository,
        analytics_service: AnalyticsService,
    ):
        self.activity_repository = activity_repository
        self.member_repository = member_repository
        self.analytics_service = analytics_service

    async def execute(
        self, church_id: int, period_days: int = 90, min_activities: int = 1
    ) -> Dict[str, Any]:
        """
        Generate member engagement report.

        Args:
            church_id: ID of the church
            period_days: Number of days to analyze
            min_activities: Minimum activities to be considered engaged

        Returns:
            Dictionary with engagement report data
        """
        # Get church members
        members = await self.member_repository.find_by_church_id(
            church_id=church_id, active_only=True
        )

        # Get activities for the period
        start_date = datetime.utcnow() - timedelta(days=period_days)
        activities = await self.activity_repository.find_by_church_id(
            church_id=church_id, start_date=start_date
        )

        # Generate engagement report using domain service
        engagement_report = (
            await self.analytics_service.generate_member_engagement_report(
                members=members,
                activities=activities,
                period_days=period_days,
                min_activities=min_activities,
            )
        )

        return engagement_report


class GenerateChurchDashboardUseCase:
    """Use case for generating church dashboard data."""

    def __init__(
        self,
        activity_repository: IActivityRepository,
        member_repository: IMemberRepository,
        event_repository: IEventRepository,
        analytics_service: AnalyticsService,
    ):
        self.activity_repository = activity_repository
        self.member_repository = member_repository
        self.event_repository = event_repository
        self.analytics_service = analytics_service

    async def execute(self, church_id: int) -> Dict[str, Any]:
        """
        Generate dashboard data for a church.

        Args:
            church_id: ID of the church

        Returns:
            Dictionary with dashboard data
        """
        # Get current date ranges
        now = datetime.utcnow()
        start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        start_of_year = now.replace(
            month=1, day=1, hour=0, minute=0, second=0, microsecond=0
        )
        last_30_days = now - timedelta(days=30)

        # Get basic counts
        total_members = len(
            await self.member_repository.find_by_church_id(
                church_id=church_id, active_only=True
            )
        )

        new_members_this_month = len(
            await self.member_repository.find_by_church_id(
                church_id=church_id, active_only=True, created_after=start_of_month
            )
        )

        # Get upcoming events
        upcoming_events = await self.event_repository.find_all(
            church_id=church_id, start_date=now, upcoming_only=True, limit=10
        )

        # Get recent activities
        recent_activities = await self.activity_repository.find_by_church_id(
            church_id=church_id, start_date=last_30_days, limit=50
        )

        # Generate analytics using domain service
        dashboard_analytics = (
            await self.analytics_service.generate_church_dashboard_analytics(
                church_id=church_id,
                total_members=total_members,
                new_members_this_month=new_members_this_month,
                upcoming_events=upcoming_events,
                recent_activities=recent_activities,
            )
        )

        return {
            "church_id": church_id,
            "generated_at": now.isoformat(),
            "summary": {
                "total_members": total_members,
                "new_members_this_month": new_members_this_month,
                "upcoming_events_count": len(upcoming_events),
                "recent_activities_count": len(recent_activities),
            },
            "upcoming_events": upcoming_events,
            "analytics": dashboard_analytics,
            "activity_summary": {
                "total_activities_30_days": len(recent_activities),
                "activity_types": self._count_activity_types(recent_activities),
            },
        }

    def _count_activity_types(self, activities: List[Activity]) -> Dict[str, int]:
        """Count activities by type."""
        counts = {}
        for activity in activities:
            counts[activity.activity_type] = counts.get(activity.activity_type, 0) + 1
        return counts


class ExportActivitiesUseCase:
    """Use case for exporting activity data."""

    def __init__(self, activity_repository: IActivityRepository):
        self.activity_repository = activity_repository

    async def execute(
        self,
        church_id: Optional[int] = None,
        member_id: Optional[int] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        activity_types: Optional[List[str]] = None,
        format: str = "csv",
    ) -> Dict[str, Any]:
        """
        Export activity data.

        Args:
            church_id: Filter by church
            member_id: Filter by member
            start_date: Export from this date
            end_date: Export until this date
            activity_types: Filter by activity types
            format: Export format (csv, json, xlsx)

        Returns:
            Dictionary with export data and metadata
        """
        # Get activities based on filters
        if member_id:
            activities = await self.activity_repository.find_by_member_id(
                member_id=member_id, start_date=start_date, end_date=end_date
            )
        elif church_id:
            activities = await self.activity_repository.find_by_church_id(
                church_id=church_id, start_date=start_date, end_date=end_date
            )
        else:
            activities = await self.activity_repository.find_all(
                start_date=start_date, end_date=end_date
            )

        # Filter by activity types if specified
        if activity_types:
            activities = [
                activity
                for activity in activities
                if activity.activity_type in activity_types
            ]

        # Format data for export
        export_data = []
        for activity in activities:
            export_data.append(
                {
                    "id": activity.id,
                    "member_id": activity.member_id,
                    "activity_type": activity.activity_type,
                    "description": activity.description,
                    "church_id": activity.church_id,
                    "activity_date": activity.activity_date.isoformat(),
                    "event_id": activity.event_id,
                    "metadata": activity.metadata,
                    "created_at": activity.created_at.isoformat(),
                }
            )

        return {
            "data": export_data,
            "metadata": {
                "total_records": len(export_data),
                "export_format": format,
                "generated_at": datetime.utcnow().isoformat(),
                "filters": {
                    "church_id": church_id,
                    "member_id": member_id,
                    "start_date": start_date.isoformat() if start_date else None,
                    "end_date": end_date.isoformat() if end_date else None,
                    "activity_types": activity_types,
                },
            },
        }
