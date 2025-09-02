"""
Common Pydantic schemas for API requests and responses
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class ChurchResponse(BaseModel):
    """Church response schema"""

    id: int
    name: str
    location: Optional[str] = None
    pastor_name: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    address: Optional[str] = None
    description: Optional[str] = None
    established_date: Optional[datetime] = None
    member_count: int = 0
    is_active: bool = True
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ChurchCreateRequest(BaseModel):
    """Church creation request schema"""

    name: str = Field(..., min_length=1, max_length=100)
    location: Optional[str] = Field(None, max_length=100)
    pastor_name: Optional[str] = Field(None, max_length=100)
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = Field(None, max_length=500)
    description: Optional[str] = Field(None, max_length=1000)
    established_date: Optional[datetime] = None


class ChurchUpdateRequest(BaseModel):
    """Church update request schema"""

    name: Optional[str] = Field(None, min_length=1, max_length=100)
    location: Optional[str] = Field(None, max_length=100)
    pastor_name: Optional[str] = Field(None, max_length=100)
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = Field(None, max_length=500)
    description: Optional[str] = Field(None, max_length=1000)
    established_date: Optional[datetime] = None


class ChurchListResponse(BaseModel):
    """Church list response schema"""

    churches: List[ChurchResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class ErrorResponse(BaseModel):
    """Error response schema"""

    detail: str
    error_code: Optional[str] = None
    field_errors: Optional[dict] = None


class MessageResponse(BaseModel):
    """Generic message response schema"""

    message: str
    success: bool = True


class PaginationMetadata(BaseModel):
    """Pagination metadata schema"""

    total: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_prev: bool
