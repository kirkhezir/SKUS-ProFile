"""
Create member use case implementation.
Handles member registration and creation.
"""

from datetime import date, datetime
from typing import Optional

from ....domain.entities.activity import Activity, ActivityType
from ....domain.entities.member import Gender, MaritalStatus, Member, MembershipStatus
from ....domain.repositories.interfaces import (
    IActivityRepository,
    IChurchRepository,
    IMemberRepository,
)
from ....domain.services.business_services import MembershipService
from ...dtos.member_dtos import CreateMemberRequest, MemberResponse


class CreateMemberUseCase:
    """
    Use case for creating a new church member.

    Coordinates member creation, validation, and activity recording.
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

    async def execute(
        self, request: CreateMemberRequest, created_by: int
    ) -> MemberResponse:
        """
        Execute the create member use case.

        Args:
            request: Create member request with member details
            created_by: ID of user creating the member

        Returns:
            Member response with created member info

        Raises:
            ValueError: If validation fails or church doesn't exist
            Exception: If duplicate email or other issues
        """
        # Validate church exists
        church = await self.church_repository.get_by_id(request.church_id)
        if not church:
            raise ValueError("Church not found")

        # Check for duplicate email in the same church
        if request.email:
            existing_member = await self.member_repository.get_by_email(request.email)
            if existing_member and existing_member.church_id == request.church_id:
                raise ValueError("Member with this email already exists in the church")

        # Convert enum strings to enum values
        gender = Gender(request.gender) if request.gender else None
        marital_status = (
            MaritalStatus(request.marital_status) if request.marital_status else None
        )

        # Create member entity
        member = Member(
            id=None,
            church_id=request.church_id,
            first_name=request.first_name,
            last_name=request.last_name,
            date_of_birth=request.date_of_birth,
            gender=gender,
            marital_status=marital_status,
            phone=request.phone,
            email=request.email,
            address=request.address,
            occupation=request.occupation,
            emergency_contact_name=request.emergency_contact_name,
            emergency_contact_phone=request.emergency_contact_phone,
            membership_date=request.membership_date or date.today(),
            baptism_date=request.baptism_date,
            status=MembershipStatus.ACTIVE,
            notes=request.notes,
            created_at=datetime.utcnow(),
        )

        # Use membership service to register the member (includes activity recording)
        created_member = await self.membership_service.register_new_member(
            member, created_by
        )

        # Convert to response DTO
        return await self._member_to_response(created_member, church.name)

    async def _member_to_response(
        self, member: Member, church_name: str
    ) -> MemberResponse:
        """
        Convert member entity to response DTO.

        Args:
            member: Member entity
            church_name: Name of the church

        Returns:
            Member response DTO
        """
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

    def _calculate_profile_completeness(self, member: Member) -> float:
        """
        Calculate profile completeness percentage.

        Args:
            member: Member entity

        Returns:
            Completeness percentage (0-100)
        """
        total_fields = 8  # Key fields for completeness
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
