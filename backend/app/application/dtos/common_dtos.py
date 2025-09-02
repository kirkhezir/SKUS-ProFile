"""
Common DTOs used across the application.
"""

from dataclasses import dataclass
from datetime import datetime
from typing import Any, Dict, List, Optional


@dataclass
class PaginationRequest:
    """Pagination request parameters."""

    skip: int = 0
    limit: int = 100

    def __post_init__(self):
        if self.skip < 0:
            self.skip = 0
        if self.limit <= 0 or self.limit > 1000:
            self.limit = 100


@dataclass
class PaginationResponse:
    """Pagination response metadata."""

    total: int
    skip: int
    limit: int
    has_next: bool
    has_previous: bool

    @classmethod
    def create(cls, total: int, skip: int, limit: int) -> "PaginationResponse":
        """Create pagination response."""
        return cls(
            total=total,
            skip=skip,
            limit=limit,
            has_next=skip + limit < total,
            has_previous=skip > 0,
        )


@dataclass
class SearchRequest:
    """Search request parameters."""

    query: str
    church_id: Optional[int] = None
    pagination: Optional[PaginationRequest] = None

    def __post_init__(self):
        if self.pagination is None:
            self.pagination = PaginationRequest()


@dataclass
class ValidationError:
    """Validation error details."""

    field: str
    message: str
    code: Optional[str] = None


@dataclass
class ApplicationError:
    """Application error response."""

    message: str
    code: str
    details: Optional[Dict[str, Any]] = None
    validation_errors: Optional[List[ValidationError]] = None


@dataclass
class SuccessResponse:
    """Generic success response."""

    message: str
    data: Optional[Dict[str, Any]] = None


@dataclass
class StatisticsResponse:
    """Statistics response structure."""

    period: str
    total_count: int
    metrics: Dict[str, Any]
    breakdown: Optional[Dict[str, Any]] = None
    trends: Optional[List[Dict[str, Any]]] = None


@dataclass
class FileUploadRequest:
    """File upload request."""

    file_name: str
    content_type: str
    file_size: int
    file_data: bytes

    def __post_init__(self):
        if self.file_size <= 0:
            raise ValueError("File size must be positive")
        if self.file_size > 10 * 1024 * 1024:  # 10MB limit
            raise ValueError("File size too large (max 10MB)")


@dataclass
class FileUploadResponse:
    """File upload response."""

    file_id: str
    file_name: str
    file_url: str
    file_size: int
    content_type: str
    uploaded_at: datetime


@dataclass
class BulkOperationRequest:
    """Bulk operation request."""

    operation: str  # 'create', 'update', 'delete'
    items: List[Dict[str, Any]]

    def __post_init__(self):
        if not self.items:
            raise ValueError("Items list cannot be empty")
        if len(self.items) > 1000:
            raise ValueError("Too many items (max 1000)")


@dataclass
class BulkOperationResponse:
    """Bulk operation response."""

    total_items: int
    successful_items: int
    failed_items: int
    errors: List[Dict[str, Any]]
    results: List[Dict[str, Any]]


@dataclass
class DateRangeRequest:
    """Date range request."""

    start_date: datetime
    end_date: datetime

    def __post_init__(self):
        if self.end_date <= self.start_date:
            raise ValueError("End date must be after start date")


@dataclass
class ExportRequest:
    """Data export request."""

    format: str  # 'csv', 'excel', 'pdf'
    filters: Optional[Dict[str, Any]] = None
    columns: Optional[List[str]] = None

    def __post_init__(self):
        valid_formats = ["csv", "excel", "pdf"]
        if self.format not in valid_formats:
            raise ValueError(f"Invalid format. Must be one of: {valid_formats}")


@dataclass
class ExportResponse:
    """Data export response."""

    export_id: str
    file_url: str
    file_name: str
    format: str
    total_records: int
    created_at: datetime
    expires_at: datetime


@dataclass
class PaginatedResponse:
    """Generic paginated response."""

    items: List[Any]
    total_count: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_previous: bool
