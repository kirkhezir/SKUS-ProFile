"""
List members use case implementation.
Handles member listing with filtering and pagination.
"""

from dataclasses import dataclass
from typing import Any, Dict, List, Optional

from ....domain.entities.member import Gender, MaritalStatus, Member, MemberStatus
from ....domain.repositories.interfaces import IMemberRepository
from ...dtos.common_dtos import PaginatedResponse
from ...dtos.member_dtos import MemberResponse, MemberSearchFilters


@dataclass
class MemberListFilters:
    """Filters for member listing."""

    church_id: Optional[int] = None
    search_term: Optional[str] = None
    status: Optional[MemberStatus] = None
    gender: Optional[Gender] = None
    marital_status: Optional[MaritalStatus] = None
    min_age: Optional[int] = None
    max_age: Optional[int] = None
    joined_after: Optional[str] = None
    joined_before: Optional[str] = None


class ListMembersUseCase:
    """
    Use case for listing members with filtering and pagination.

    Handles member search and filtering with proper authorization.
    """

    def __init__(self, member_repository: IMemberRepository):
        self.member_repository = member_repository

    async def execute(
        self,
        filters: MemberListFilters,
        page: int = 1,
        page_size: int = 10,
        sort_by: str = "first_name",
        sort_order: str = "asc",
        user_church_id: Optional[int] = None,
    ) -> PaginatedResponse[MemberResponse]:
        """
        List members with filtering and pagination.

        Args:
            filters: Search and filter criteria
            page: Page number (1-based)
            page_size: Number of items per page
            sort_by: Field to sort by
            sort_order: Sort order ("asc" or "desc")
            user_church_id: Church ID for authorization (None for admin access)

        Returns:
            PaginatedResponse containing member data
        """
        # Apply church filter if user is restricted to a specific church
        if user_church_id:
            filters.church_id = user_church_id

        # Build repository filters
        repo_filters = {}
        if filters.church_id:
            repo_filters["church_id"] = filters.church_id
        if filters.status:
            repo_filters["membership_status"] = filters.status
        if filters.gender:
            repo_filters["gender"] = filters.gender
        if filters.marital_status:
            repo_filters["marital_status"] = filters.marital_status

        # Get total count
        total_count = await self.member_repository.count_with_filters(
            search_term=filters.search_term, **repo_filters
        )

        # Calculate pagination
        offset = (page - 1) * page_size
        total_pages = (total_count + page_size - 1) // page_size

        # Get members
        members = await self.member_repository.get_with_filters(
            search_term=filters.search_term,
            limit=page_size,
            offset=offset,
            sort_by=sort_by,
            sort_order=sort_order,
            **repo_filters,
        )

        # Convert to response DTOs
        member_responses = []
        for member in members:
            # Get church information
            church = await self.member_repository.get_church_by_id(member.church_id)

            member_responses.append(
                MemberResponse(
                    id=member.id,
                    first_name=member.first_name,
                    last_name=member.last_name,
                    email=member.email,
                    phone=member.phone,
                    date_of_birth=member.date_of_birth,
                    gender=member.gender,
                    marital_status=member.marital_status,
                    address=member.address,
                    emergency_contact=member.emergency_contact,
                    membership_status=member.membership_status,
                    join_date=member.join_date,
                    baptism_date=member.baptism_date,
                    church_id=member.church_id,
                    church_name=church.name if church else None,
                    notes=member.notes,
                    profile_image_url=member.profile_image_url,
                    created_at=member.created_at,
                    updated_at=member.updated_at,
                )
            )

        return PaginatedResponse(
            items=member_responses,
            total_count=total_count,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_previous=page > 1,
        )
