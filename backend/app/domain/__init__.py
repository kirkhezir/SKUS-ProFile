# Domain layer - Contains business logic and rules
"""
Domain layer exports
"""

# Entities
from .entities.user import User, UserRole
from .entities.member import Member, MembershipStatus, Gender, MaritalStatus
from .entities.church import Church
from .entities.event import Event, EventStatus, EventType
from .entities.activity import Activity, ActivityType

# Repository interfaces
from .repositories.interfaces import (
    IUserRepository,
    IMemberRepository,
    IChurchRepository,
    IEventRepository,
    IActivityRepository,
)

# Business services
from .services.business_services import (
    IAuthenticationService,
    IEmailService,
    MembershipService,
    EventService,
    AnalyticsService,
    MembershipStats,
    EventStats,
    ActivityStats,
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
