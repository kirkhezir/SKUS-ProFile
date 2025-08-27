"""
Member application service.
Coordinates member-related use cases and operations.
"""

from typing import List, Optional, Dict, Any
from datetime import date

from ...domain.repositories.interfaces import (
    IMemberRepository,
    IChurchRepository,
    IActivityRepository,
)
from ...domain.services.business_services import MembershipService
from ..use_cases.members.create_member_use_case import CreateMemberUseCase
from ..dtos.member_dtos import (
    CreateMemberRequest,
    MemberResponse,
    MemberListResponse,
    UpdateMemberRequest,
    SearchMembersRequest,
    MemberStatisticsRequest,
    MemberStatisticsResponse,
    RecordBaptismRequest,
    RecordBaptismResponse,
    TransferMemberRequest,
    TransferMemberResponse,
    MemberEngagementResponse,
)
from ..dtos.common_dtos import PaginationResponse


class MemberApplicationService:
    """
    Member application service.

    Provides high-level member management operations by coordinating
    use cases and handling cross-cutting concerns.
    """

    def __init__(
        self,
        member_repository: IMemberRepository,
        church_repository: IChurchRepository,
        activity_repository: IActivityRepository,
        membership_service: MembershipService,
    ):
        self.member_repository = member_repository
        self.church_repository = church_repository
        self.activity_repository = activity_repository
        self.membership_service = membership_service

        # Initialize use cases
        self.create_member_use_case = CreateMemberUseCase(
            member_repository,
            church_repository,
            activity_repository,
            membership_service,
        )

    async def create_member(
        self, request: CreateMemberRequest, created_by: int
    ) -> MemberResponse:
        """
        Create a new church member.

        Args:
            request: Create member request with member details
            created_by: ID of user creating the member

        Returns:
            Member response with created member info
        """
        return await self.create_member_use_case.execute(request, created_by)

    async def get_member(
        self, member_id: int, user_church_id: Optional[int] = None
    ) -> MemberResponse:
        """
        Get member by ID with access control.

        Args:
            member_id: ID of member to retrieve
            user_church_id: Church ID of requesting user (for access control)

        Returns:
            Member response
        """
        member = await self.member_repository.get_by_id(member_id)
        if not member:
            raise ValueError("Member not found")

        # Check access control
        if user_church_id and member.church_id != user_church_id:
            raise ValueError("Access denied: Member belongs to different church")

        # Get church name
        church = await self.church_repository.get_by_id(member.church_id)
        church_name = church.name if church else None

        return await self._member_to_response(member, church_name)

    async def update_member(
        self,
        member_id: int,
        request: UpdateMemberRequest,
        user_church_id: Optional[int] = None,
    ) -> MemberResponse:
        """
        Update member information.

        Args:
            member_id: ID of member to update
            request: Update member request
            user_church_id: Church ID of requesting user (for access control)

        Returns:
            Updated member response
        """
        member = await self.member_repository.get_by_id(member_id)
        if not member:
            raise ValueError("Member not found")

        # Check access control
        if user_church_id and member.church_id != user_church_id:
            raise ValueError("Access denied: Member belongs to different church")

        # Check for duplicate email if changing email
        if request.email and request.email != member.email:
            existing_member = await self.member_repository.get_by_email(request.email)
            if existing_member and existing_member.church_id == member.church_id:
                raise ValueError("Member with this email already exists in the church")

        # Update member fields
        if request.first_name:
            member.first_name = request.first_name
        if request.last_name:
            member.last_name = request.last_name
        if request.date_of_birth is not None:
            member.date_of_birth = request.date_of_birth
        if request.gender:
            from ...domain.entities.member import Gender

            member.gender = Gender(request.gender)
        if request.marital_status:
            from ...domain.entities.member import MaritalStatus

            member.marital_status = MaritalStatus(request.marital_status)
        if request.phone is not None:
            member.phone = request.phone
        if request.email is not None:
            member.email = request.email
        if request.address is not None:
            member.address = request.address
        if request.occupation is not None:
            member.occupation = request.occupation
        if request.emergency_contact_name is not None:
            member.emergency_contact_name = request.emergency_contact_name
        if request.emergency_contact_phone is not None:
            member.emergency_contact_phone = request.emergency_contact_phone
        if request.membership_date is not None:
            member.membership_date = request.membership_date
        if request.baptism_date is not None:
            member.set_baptism_date(request.baptism_date)
        if request.status:
            from ...domain.entities.member import MembershipStatus

            status = MembershipStatus(request.status)
            member.status = status
        if request.notes is not None:
            member.notes = request.notes

        # Save updated member
        updated_member = await self.member_repository.update(member)

        # Get church name
        church = await self.church_repository.get_by_id(member.church_id)
        church_name = church.name if church else None

        return await self._member_to_response(updated_member, church_name)

    async def delete_member(
        self, member_id: int, user_church_id: Optional[int] = None
    ) -> bool:
        """
        Delete member (soft delete by setting status to inactive).

        Args:
            member_id: ID of member to delete
            user_church_id: Church ID of requesting user (for access control)

        Returns:
            True if successful
        """
        member = await self.member_repository.get_by_id(member_id)
        if not member:
            raise ValueError("Member not found")

        # Check access control
        if user_church_id and member.church_id != user_church_id:
            raise ValueError("Access denied: Member belongs to different church")

        # Soft delete by deactivating
        member.deactivate()
        await self.member_repository.update(member)

        return True

    async def search_members(self, request: SearchMembersRequest) -> MemberListResponse:
        """
        Search members with filters and pagination.

        Args:
            request: Search request with filters

        Returns:
            Paginated list of members
        """
        # Get church to validate access
        church = await self.church_repository.get_by_id(request.church_id)
        if not church:
            raise ValueError("Church not found")

        # Search members (implementation would depend on repository)
        # For now, get all members and apply basic filtering
        all_members = await self.member_repository.get_by_church(
            request.church_id, request.skip, request.limit
        )

        # Convert to response format
        member_responses = []
        for member in all_members:
            response = await self._member_to_response(member, church.name)
            member_responses.append(response)

        # Get total count for pagination
        total_members = len(
            await self.member_repository.get_by_church(request.church_id, 0, 10000)
        )

        pagination = PaginationResponse.create(
            total_members, request.skip, request.limit
        )

        return MemberListResponse(members=member_responses, pagination=pagination)

    async def get_member_statistics(
        self, request: MemberStatisticsRequest
    ) -> MemberStatisticsResponse:
        """
        Get member statistics for a church.

        Args:
            request: Statistics request

        Returns:
            Member statistics
        """
        stats = await self.membership_service.get_membership_statistics(
            request.church_id
        )

        return MemberStatisticsResponse(
            total_members=stats.total_members,
            active_members=stats.active_members,
            inactive_members=stats.inactive_members,
            new_this_month=stats.new_this_month,
            baptized_members=stats.baptized_members,
            avg_age=stats.avg_age,
            age_groups=stats.age_groups,
            gender_distribution=stats.gender_distribution,
            marital_status_distribution={},  # Would be implemented
            membership_trends=[],  # Would be implemented
            baptism_trends=[],  # Would be implemented
        )

    async def record_baptism(
        self, request: RecordBaptismRequest, recorded_by: int
    ) -> RecordBaptismResponse:
        """
        Record member baptism.

        Args:
            request: Baptism record request
            recorded_by: ID of user recording the baptism

        Returns:
            Baptism record response
        """
        activity = await self.membership_service.record_baptism(
            request.member_id, request.baptism_date, recorded_by, request.notes
        )

        return RecordBaptismResponse(
            message="Baptism recorded successfully",
            member_id=request.member_id,
            activity_id=activity.id,
            baptism_date=request.baptism_date,
        )

    async def transfer_member(
        self, request: TransferMemberRequest, transferred_by: int
    ) -> TransferMemberResponse:
        """
        Transfer member to another church.

        Args:
            request: Transfer request
            transferred_by: ID of user performing the transfer

        Returns:
            Transfer response
        """
        # Get original church ID
        member = await self.member_repository.get_by_id(request.member_id)
        if not member:
            raise ValueError("Member not found")

        from_church_id = member.church_id

        # Perform transfer
        updated_member = await self.membership_service.transfer_member(
            request.member_id, request.to_church_id, transferred_by
        )

        return TransferMemberResponse(
            message="Member transferred successfully",
            member_id=request.member_id,
            from_church_id=from_church_id,
            to_church_id=request.to_church_id,
            activity_id=0,  # Would get from activity creation
        )

    async def _member_to_response(
        self, member, church_name: Optional[str]
    ) -> MemberResponse:
        """Convert member entity to response DTO."""
        return MemberResponse(
            id=member.id,
            church_id=member.church_id,
            church_name=church_name,
            first_name=member.first_name,
            last_name=member.last_name,
            full_name=member.full_name,
            date_of_birth=member.date_of_birth,
            age=member.age,
            age_group=member.get_age_group(),
            gender=member.gender.value if member.gender else None,
            marital_status=(
                member.marital_status.value if member.marital_status else None
            ),
            phone=member.phone,
            email=member.email,
            address=member.address,
            occupation=member.occupation,
            emergency_contact_name=member.emergency_contact_name,
            emergency_contact_phone=member.emergency_contact_phone,
            membership_date=member.membership_date,
            membership_duration_years=member.membership_duration_years,
            baptism_date=member.baptism_date,
            is_baptized=member.is_baptized,
            status=member.status.value,
            is_active=member.is_active,
            notes=member.notes,
            profile_image_url=member.profile_image_url,
            created_at=member.created_at,
            updated_at=member.updated_at,
            profile_completeness=self._calculate_profile_completeness(member),
            missing_info=member.get_missing_info(),
        )

    def _calculate_profile_completeness(self, member) -> float:
        """Calculate profile completeness percentage."""
        total_fields = 8
        completed_fields = 0

        if member.phone:
            completed_fields += 1
        if member.email:
            completed_fields += 1
        if member.date_of_birth:
            completed_fields += 1
        if member.address:
            completed_fields += 1
        if member.occupation:
            completed_fields += 1
        if member.emergency_contact_name:
            completed_fields += 1
        if member.emergency_contact_phone:
            completed_fields += 1
        if member.gender:
            completed_fields += 1

        return round((completed_fields / total_fields) * 100, 1)
