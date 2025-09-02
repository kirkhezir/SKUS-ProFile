# Domain layer - Contains business logic and rules
"""
Domain layer exports
"""

from .entities.activity import Activity, ActivityType
from .entities.church import Church
from .entities.event import Event, EventStatus, EventType
from .entities.member import Gender, MaritalStatus, Member, MembershipStatus

# Entities
from .entities.user import User, UserRole

# Repository interfaces
from .repositories.interfaces import (
    IActivityRepository,
    IChurchRepository,
    IEventRepository,
    IMemberRepository,
    IUserRepository,
)

# Business services
from .services.business_services import (
    ActivityStats,
    AnalyticsService,
    EventService,
    EventStats,
    IAuthenticationService,
    IEmailService,
    MembershipService,
    MembershipStats,
)

__all__ = [
    # Entities
    "User",
    "UserRole",
    "Member",
    "MembershipStatus",
    "Gender",
    "MaritalStatus",
    "Church",
    "Event",
    "EventStatus",
    "EventType",
    "Activity",
    "ActivityType",
    # Repository interfaces
    "IUserRepository",
    "IMemberRepository",
    "IChurchRepository",
    "IEventRepository",
    "IActivityRepository",
    # Business services
    "IAuthenticationService",
    "IEmailService",
    "MembershipService",
    "EventService",
    "AnalyticsService",
    "MembershipStats",
    "EventStats",
    "ActivityStats",
]
