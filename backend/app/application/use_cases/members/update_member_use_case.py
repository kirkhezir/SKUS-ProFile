"""
Update member use case implementation.
Handles member information updates.
"""

from typing import Optional

from ....domain.entities.member import Member
from ....domain.repositories.interfaces import IMemberRepository, IActivityRepository
from ....domain.services.business_services import MembershipService
from ...dtos.member_dtos import UpdateMemberRequest, MemberResponse
from ...dtos.common_dtos import NotFoundError, ValidationError


class UpdateMemberUseCase:
    """
    Use case for updating member information.

    Handles member updates with validation and activity tracking.
    """

    def __init__(
        self,
        member_repository: IMemberRepository,
        activity_repository: IActivityRepository,
        membership_service: MembershipService,
    ):
        self.member_repository = member_repository
        self.activity_repository = activity_repository
        self.membership_service = membership_service

    async def execute(
        self,
        member_id: int,
        request: UpdateMemberRequest,
        user_id: int,
        user_church_id: Optional[int] = None,
    ) -> MemberResponse:
        """
        Update member information.

        Args:
            member_id: ID of the member to update
            request: Update request data
            user_id: ID of the user making the update
            user_church_id: Church ID of the requesting user (for authorization)

        Returns:
            MemberResponse: Updated member data

        Raises:
            NotFoundError: If member not found or not accessible
            ValidationError: If update data is invalid
        """
        # Get existing member
        existing_member = await self.member_repository.get_by_id(member_id)
        if not existing_member:
            raise NotFoundError(f"Member with ID {member_id} not found")

        # Check church access if user_church_id provided
        if user_church_id and existing_member.church_id != user_church_id:
            raise NotFoundError(f"Member with ID {member_id} not found")

        # Validate email uniqueness if email is being changed
        if request.email and request.email != existing_member.email:
            existing_email_member = await self.member_repository.get_by_email(
                request.email
            )
            if existing_email_member and existing_email_member.id != member_id:
                raise ValidationError(
                    "Email address is already in use by another member"
                )

        # Create updated member entity
        updated_member = Member(
            id=existing_member.id,
            first_name=request.first_name or existing_member.first_name,
            last_name=request.last_name or existing_member.last_name,
            email=request.email or existing_member.email,
            phone=request.phone or existing_member.phone,
            date_of_birth=request.date_of_birth or existing_member.date_of_birth,
            gender=request.gender or existing_member.gender,
            marital_status=request.marital_status or existing_member.marital_status,
            address=request.address or existing_member.address,
            emergency_contact=request.emergency_contact
            or existing_member.emergency_contact,
            membership_status=request.membership_status
            or existing_member.membership_status,
            join_date=request.join_date or existing_member.join_date,
            baptism_date=request.baptism_date or existing_member.baptism_date,
            church_id=existing_member.church_id,  # Church ID should not change via update
            notes=request.notes or existing_member.notes,
            profile_image_url=request.profile_image_url
            or existing_member.profile_image_url,
            created_at=existing_member.created_at,
            updated_at=existing_member.updated_at,
        )

        # Validate business rules
        validation_result = self.membership_service.validate_member_update(
            existing_member, updated_member
        )
        if not validation_result.is_valid:
            raise ValidationError(validation_result.error_message)

        # Update member in repository
        saved_member = await self.member_repository.update(updated_member)

        # Record update activity
        from ....domain.entities.activity import Activity, ActivityType

        activity = Activity(
            member_id=saved_member.id,
            church_id=saved_member.church_id,
            activity_type=ActivityType.MEMBER_UPDATED,
            description=f"Member information updated by user {user_id}",
            points=0,  # No points for updates
            performed_by=user_id,
        )
        await self.activity_repository.add(activity)

        # Get member church for response
        church = await self.member_repository.get_church_by_id(saved_member.church_id)

        return MemberResponse(
            id=saved_member.id,
            first_name=saved_member.first_name,
            last_name=saved_member.last_name,
            email=saved_member.email,
            phone=saved_member.phone,
            date_of_birth=saved_member.date_of_birth,
            gender=saved_member.gender,
            marital_status=saved_member.marital_status,
            address=saved_member.address,
            emergency_contact=saved_member.emergency_contact,
            membership_status=saved_member.membership_status,
            join_date=saved_member.join_date,
            baptism_date=saved_member.baptism_date,
            church_id=saved_member.church_id,
            church_name=church.name if church else None,
            notes=saved_member.notes,
            profile_image_url=saved_member.profile_image_url,
            created_at=saved_member.created_at,
            updated_at=saved_member.updated_at,
        )
