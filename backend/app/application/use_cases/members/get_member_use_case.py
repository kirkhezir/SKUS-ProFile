"""
Get member use case implementation.
Handles member retrieval and viewing.
"""

from typing import Optional

from ....domain.entities.member import Member
from ....domain.repositories.interfaces import IMemberRepository
from ....domain.services.business_services import MembershipService
from ...dtos.common_dtos import NotFoundError
from ...dtos.member_dtos import MemberResponse


class GetMemberUseCase:
    """
    Use case for retrieving a specific member.

    Handles member lookup with proper authorization checks.
    """

    def __init__(
        self,
        member_repository: IMemberRepository,
        membership_service: MembershipService,
    ):
        self.member_repository = member_repository
        self.membership_service = membership_service

    async def execute(
        self, member_id: int, user_church_id: Optional[int] = None
    ) -> MemberResponse:
        """
        Retrieve a member by ID.

        Args:
            member_id: ID of the member to retrieve
            user_church_id: Church ID of the requesting user (for authorization)

        Returns:
            MemberResponse: The member data

        Raises:
            NotFoundError: If member not found or not accessible
        """
        # Get member from repository
        member = await self.member_repository.get_by_id(member_id)
        if not member:
            raise NotFoundError(f"Member with ID {member_id} not found")

        # Check church access if user_church_id provided
        if user_church_id and member.church_id != user_church_id:
            raise NotFoundError(f"Member with ID {member_id} not found")

        # Get member church for response
        church = await self.member_repository.get_church_by_id(member.church_id)

        return MemberResponse(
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
