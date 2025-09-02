"""
Member management Pydantic schemas for API requests and responses
"""

from datetime import date, datetime
from enum import Enum
from typing import Any, List, Optional

from pydantic import BaseModel, EmailStr, Field, validator


class MemberStatus(str, Enum):
    """Member status enumeration"""

    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    PENDING = "PENDING"
    SUSPENDED = "SUSPENDED"


class Gender(str, Enum):
    """Gender enumeration"""

    MALE = "MALE"
    FEMALE = "FEMALE"
    OTHER = "OTHER"


class MemberCreateRequest(BaseModel):
    """Member creation request schema"""

    first_name: str = Field(..., min_length=1, max_length=50)
    last_name: str = Field(..., min_length=1, max_length=50)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, max_length=20)
    date_of_birth: Optional[date] = None
    gender: Optional[Gender] = None
    address: Optional[str] = Field(None, max_length=500)
    church_id: int = Field(..., gt=0)
    status: MemberStatus = MemberStatus.ACTIVE
    notes: Optional[str] = Field(None, max_length=1000)


class MemberUpdateRequest(BaseModel):
    """Member update request schema"""

    first_name: Optional[str] = Field(None, min_length=1, max_length=50)
    last_name: Optional[str] = Field(None, min_length=1, max_length=50)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, max_length=20)
    date_of_birth: Optional[date] = None
    gender: Optional[Gender] = None
    address: Optional[str] = Field(None, max_length=500)
    status: Optional[MemberStatus] = None
    notes: Optional[str] = Field(None, max_length=1000)


class MemberResponse(BaseModel):
    """Member response schema"""

    id: int
    first_name: str
    last_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    church_id: int
    church_name: Optional[str] = None
    status: str
    profile_image_url: Optional[str] = None
    engagement_score: Optional[float] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    is_deleted: bool = False

    class Config:
        from_attributes = True


class MemberListResponse(BaseModel):
    """Member list response schema"""

    members: List[MemberResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class MemberSearchRequest(BaseModel):
    """Member search request schema"""

    query: Optional[str] = None
    church_id: Optional[int] = None
    status: Optional[MemberStatus] = None
    gender: Optional[Gender] = None
    age_min: Optional[int] = Field(None, ge=0, le=150)
    age_max: Optional[int] = Field(None, ge=0, le=150)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    page: int = Field(1, ge=1)
    page_size: int = Field(20, ge=1, le=100)
    sort_by: str = "created_at"
    sort_order: str = "desc"

    @validator("age_max")
    def validate_age_range(cls, v, values):
        if v is not None and "age_min" in values and values["age_min"] is not None:
            if v < values["age_min"]:
                raise ValueError("age_max must be greater than or equal to age_min")
        return v


class MemberStatsResponse(BaseModel):
    """Member statistics response schema"""

    total_members: int
    active_members: int
    inactive_members: int
    pending_members: int
    new_members_this_month: int
    average_engagement_score: Optional[float] = None
    gender_distribution: dict = {}
    age_distribution: dict = {}
    church_distribution: dict = {}


class MemberBulkOperationRequest(BaseModel):
    """Member bulk operation request schema"""

    operation: str = Field(..., pattern="^(create|update|delete)$")
    member_ids: Optional[List[int]] = Field(None, min_items=1)
    members_data: Optional[List[dict]] = Field(None, min_items=1)
    church_id: Optional[int] = None

    @validator("members_data")
    def validate_operation_data(cls, v, values):
        operation = values.get("operation")
        if operation == "create" and not v:
            raise ValueError("members_data is required for create operation")
        return v

    @validator("member_ids")
    def validate_member_ids(cls, v, values):
        operation = values.get("operation")
        if operation in ["update", "delete"] and not v:
            raise ValueError("member_ids is required for update/delete operations")
        return v


class MemberBulkOperationResponse(BaseModel):
    """Member bulk operation response schema"""

    operation: str
    total_requested: int
    successful: int
    failed: int
    errors: List[dict] = []
    results: List[dict] = []
