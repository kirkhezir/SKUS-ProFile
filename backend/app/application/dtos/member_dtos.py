"""
Member DTOs for member management operations.
"""

from dataclasses import dataclass
from typing import Optional, List, Dict, Any
from datetime import datetime, date

from .common_dtos import PaginationResponse, StatisticsResponse


@dataclass
class CreateMemberRequest:
    """Create member request."""

    church_id: int
    first_name: str
    last_name: str
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    marital_status: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    occupation: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    membership_date: Optional[date] = None
    baptism_date: Optional[date] = None
    notes: Optional[str] = None

    def __post_init__(self):
        # Validate required fields
        if not self.first_name or not self.first_name.strip():
            raise ValueError("First name is required")
        if not self.last_name or not self.last_name.strip():
            raise ValueError("Last name is required")
        if not self.church_id:
            raise ValueError("Church ID is required")

        # Validate email format if provided
        if self.email and "@" not in self.email:
            raise ValueError("Invalid email format")

        # Validate dates
        if self.date_of_birth and self.date_of_birth > date.today():
            raise ValueError("Date of birth cannot be in the future")

        if self.membership_date and self.membership_date > date.today():
            raise ValueError("Membership date cannot be in the future")

        if self.baptism_date and self.baptism_date > date.today():
            raise ValueError("Baptism date cannot be in the future")

        # Validate baptism date not before birth
        if (
            self.date_of_birth
            and self.baptism_date
            and self.baptism_date < self.date_of_birth
        ):
            raise ValueError("Baptism date cannot be before date of birth")

        # Normalize fields
        self.first_name = self.first_name.strip()
        self.last_name = self.last_name.strip()
        if self.email:
            self.email = self.email.strip().lower()
        if self.phone:
            self.phone = self.phone.strip()


@dataclass
class UpdateMemberRequest:
    """Update member request."""

    first_name: Optional[str] = None
    last_name: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    marital_status: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    occupation: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    membership_date: Optional[date] = None
    baptism_date: Optional[date] = None
    status: Optional[str] = None
    notes: Optional[str] = None

    def __post_init__(self):
        # Validate email format if provided
        if self.email and "@" not in self.email:
            raise ValueError("Invalid email format")

        # Validate dates if provided
        if self.date_of_birth and self.date_of_birth > date.today():
            raise ValueError("Date of birth cannot be in the future")

        if self.membership_date and self.membership_date > date.today():
            raise ValueError("Membership date cannot be in the future")

        if self.baptism_date and self.baptism_date > date.today():
            raise ValueError("Baptism date cannot be in the future")

        # Normalize fields
        if self.first_name:
            self.first_name = self.first_name.strip()
        if self.last_name:
            self.last_name = self.last_name.strip()
        if self.email:
            self.email = self.email.strip().lower()
        if self.phone:
            self.phone = self.phone.strip()


@dataclass
class MemberResponse:
    """Member response."""

    id: int
    church_id: int
    church_name: Optional[str]
    first_name: str
    last_name: str
    full_name: str
    date_of_birth: Optional[date]
    age: Optional[int]
    age_group: str
    gender: Optional[str]
    marital_status: Optional[str]
    phone: Optional[str]
    email: Optional[str]
    address: Optional[str]
    occupation: Optional[str]
    emergency_contact_name: Optional[str]
    emergency_contact_phone: Optional[str]
    membership_date: Optional[date]
    membership_duration_years: Optional[float]
    baptism_date: Optional[date]
    is_baptized: bool
    status: str
    is_active: bool
    notes: Optional[str]
    profile_image_url: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]

    # Profile completeness
    profile_completeness: float
    missing_info: List[str]


@dataclass
class MemberListResponse:
    """Member list response."""

    members: List[MemberResponse]
    pagination: PaginationResponse


@dataclass
class SearchMembersRequest:
    """Search members request."""

    church_id: int
    query: Optional[str] = None
    status: Optional[str] = None
    gender: Optional[str] = None
    marital_status: Optional[str] = None
    age_group: Optional[str] = None
    baptized: Optional[bool] = None
    skip: int = 0
    limit: int = 100

    def __post_init__(self):
        if self.skip < 0:
            self.skip = 0
        if self.limit <= 0 or self.limit > 1000:
            self.limit = 100


@dataclass
class MemberStatisticsRequest:
    """Member statistics request."""

    church_id: int
    start_date: Optional[date] = None
    end_date: Optional[date] = None


@dataclass
class MemberStatisticsResponse:
    """Member statistics response."""

    total_members: int
    active_members: int
    inactive_members: int
    new_this_month: int
    baptized_members: int
    avg_age: float
    age_groups: Dict[str, int]
    gender_distribution: Dict[str, int]
    marital_status_distribution: Dict[str, int]
    membership_trends: List[Dict[str, Any]]
    baptism_trends: List[Dict[str, Any]]


@dataclass
class RecordBaptismRequest:
    """Record baptism request."""

    member_id: int
    baptism_date: date
    location: Optional[str] = None
    officiant: Optional[str] = None
    notes: Optional[str] = None

    def __post_init__(self):
        if self.baptism_date > date.today():
            raise ValueError("Baptism date cannot be in the future")


@dataclass
class RecordBaptismResponse:
    """Record baptism response."""

    message: str
    member_id: int
    activity_id: int
    baptism_date: date


@dataclass
class TransferMemberRequest:
    """Transfer member request."""

    member_id: int
    to_church_id: int
    transfer_date: Optional[date] = None
    reason: Optional[str] = None

    def __post_init__(self):
        if self.transfer_date and self.transfer_date > date.today():
            raise ValueError("Transfer date cannot be in the future")


@dataclass
class TransferMemberResponse:
    """Transfer member response."""

    message: str
    member_id: int
    from_church_id: int
    to_church_id: int
    activity_id: int


@dataclass
class MemberActivityResponse:
    """Member activity response."""

    id: int
    activity_type: str
    title: str
    description: Optional[str]
    activity_date: Optional[datetime]
    status: str
    points: Optional[int]
    notes: Optional[str]
    created_at: datetime


@dataclass
class MemberActivitiesResponse:
    """Member activities response."""

    member_id: int
    activities: List[MemberActivityResponse]
    total_activities: int
    total_points: int
    engagement_score: float
    pagination: PaginationResponse


@dataclass
class MemberEngagementResponse:
    """Member engagement response."""

    member_id: int
    member_name: str
    total_activities: int
    total_points: int
    engagement_score: float
    last_activity_date: Optional[datetime]
    activity_breakdown: Dict[str, int]
    recent_activities: List[MemberActivityResponse]
