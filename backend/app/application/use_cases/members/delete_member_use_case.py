"""
Delete member use case implementation.
Handles member deletion (soft delete).
"""

from typing import Optional

from ....domain.repositories.interfaces import IMemberRepository, IActivityRepository
from ....domain.services.business_services import MembershipService
from ...dtos.common_dtos import NotFoundError, ValidationError


class DeleteMemberUseCase:
    """
    Use case for deleting a member (soft delete).

    Handles member deletion with proper validation and activity tracking.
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
        self, member_id: int, user_id: int, user_church_id: Optional[int] = None
    ) -> dict:
        """
        Delete a member (soft delete).

        Args:
            member_id: ID of the member to delete
            user_id: ID of the user performing the deletion
            user_church_id: Church ID of the requesting user (for authorization)

        Returns:
            dict: Success confirmation

        Raises:
            NotFoundError: If member not found or not accessible
            ValidationError: If member cannot be deleted
        """
        # Get existing member
        existing_member = await self.member_repository.get_by_id(member_id)
        if not existing_member:
            raise NotFoundError(f"Member with ID {member_id} not found")

        # Check church access if user_church_id provided
        if user_church_id and existing_member.church_id != user_church_id:
            raise NotFoundError(f"Member with ID {member_id} not found")

        # Validate deletion
        validation_result = self.membership_service.validate_member_deletion(
            existing_member
        )
        if not validation_result.is_valid:
            raise ValidationError(validation_result.error_message)

        # Perform soft delete
        await self.member_repository.soft_delete(member_id)

        # Record deletion activity
        from ....domain.entities.activity import Activity, ActivityType

        activity = Activity(
            member_id=existing_member.id,
            church_id=existing_member.church_id,
            activity_type=ActivityType.MEMBER_DELETED,
            description=f"Member {existing_member.first_name} {existing_member.last_name} was deleted by user {user_id}",
            points=0,  # No points for deletions
            performed_by=user_id,
        )
        await self.activity_repository.add(activity)

        return {
            "success": True,
            "message": f"Member {existing_member.first_name} {existing_member.last_name} has been deleted",
            "member_id": member_id,
        }
