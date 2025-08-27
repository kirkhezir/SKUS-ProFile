"""
Church management use cases.
Handles church creation, updates, and multi-location management.
"""

from typing import List, Optional
from datetime import datetime

from ....domain.entities.church import Church
from ....domain.entities.member import Member
from ....domain.repositories.interfaces import IChurchRepository, IMemberRepository
from ....domain.services.business_services import MembershipService
from ...dtos.common_dtos import SuccessResponse, ErrorResponse
from ...common import (
    ApplicationError,
    NotFoundError,
    ValidationError,
    BusinessRuleViolationError,
)


class CreateChurchUseCase:
    """Use case for creating a new church."""

    def __init__(
        self,
        church_repository: IChurchRepository,
        membership_service: MembershipService,
    ):
        self.church_repository = church_repository
        self.membership_service = membership_service

    async def execute(
        self,
        name: str,
        address: str,
        created_by: int,
        phone: Optional[str] = None,
        email: Optional[str] = None,
        pastor_name: Optional[str] = None,
        parent_church_id: Optional[int] = None,
    ) -> Church:
        """
        Create a new church.

        Args:
            name: Church name
            address: Church address
            phone: Contact phone number
            email: Contact email
            pastor_name: Name of the pastor
            created_by: ID of user creating the church
            parent_church_id: ID of parent church (for branches)

        Returns:
            Created church entity

        Raises:
            ValidationError: If church data is invalid
            BusinessRuleViolationError: If business rules are violated
        """
        # Validate church name uniqueness
        existing_church = await self.church_repository.find_by_name(name)
        if existing_church:
            raise ValidationError(
                "Church name already exists",
                field_errors={"name": ["A church with this name already exists"]},
            )

        # Validate parent church if specified
        if parent_church_id:
            parent_church = await self.church_repository.find_by_id(parent_church_id)
            if not parent_church:
                raise NotFoundError(
                    f"Parent church not found",
                    resource_type="Church",
                    resource_id=parent_church_id,
                )

        # Create church entity
        church = Church(
            name=name,
            address=address,
            phone=phone,
            email=email,
            pastor_name=pastor_name,
            parent_church_id=parent_church_id,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )

        # Save church
        created_church = await self.church_repository.create(church)

        return created_church


class UpdateChurchUseCase:
    """Use case for updating church information."""

    def __init__(
        self,
        church_repository: IChurchRepository,
        membership_service: MembershipService,
    ):
        self.church_repository = church_repository
        self.membership_service = membership_service

    async def execute(
        self,
        church_id: int,
        updated_by: int,
        name: Optional[str] = None,
        address: Optional[str] = None,
        phone: Optional[str] = None,
        email: Optional[str] = None,
        pastor_name: Optional[str] = None,
    ) -> Church:
        """
        Update church information.

        Args:
            church_id: ID of church to update
            name: New church name
            address: New church address
            phone: New contact phone
            email: New contact email
            pastor_name: New pastor name
            updated_by: ID of user making the update

        Returns:
            Updated church entity

        Raises:
            NotFoundError: If church doesn't exist
            ValidationError: If update data is invalid
        """
        # Get existing church
        church = await self.church_repository.find_by_id(church_id)
        if not church:
            raise NotFoundError(
                "Church not found", resource_type="Church", resource_id=church_id
            )

        # Validate name uniqueness if changing name
        if name and name != church.name:
            existing_church = await self.church_repository.find_by_name(name)
            if existing_church:
                raise ValidationError(
                    "Church name already exists",
                    field_errors={"name": ["A church with this name already exists"]},
                )

        # Update church fields
        if name is not None:
            church.name = name
        if address is not None:
            church.address = address
        if phone is not None:
            church.phone = phone
        if email is not None:
            church.email = email
        if pastor_name is not None:
            church.pastor_name = pastor_name

        church.updated_at = datetime.utcnow()

        # Save updated church
        updated_church = await self.church_repository.update(church)

        return updated_church


class GetChurchUseCase:
    """Use case for retrieving church information."""

    def __init__(self, church_repository: IChurchRepository):
        self.church_repository = church_repository

    async def execute(self, church_id: int) -> Church:
        """
        Get church by ID.

        Args:
            church_id: ID of church to retrieve

        Returns:
            Church entity

        Raises:
            NotFoundError: If church doesn't exist
        """
        church = await self.church_repository.find_by_id(church_id)
        if not church:
            raise NotFoundError(
                "Church not found", resource_type="Church", resource_id=church_id
            )

        return church


class ListChurchesUseCase:
    """Use case for listing churches with filtering."""

    def __init__(self, church_repository: IChurchRepository):
        self.church_repository = church_repository

    async def execute(
        self,
        parent_church_id: Optional[int] = None,
        search_term: Optional[str] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Church]:
        """
        List churches with optional filtering.

        Args:
            parent_church_id: Filter by parent church (for branches)
            search_term: Search in church name or address
            skip: Number of records to skip
            limit: Maximum number of records to return

        Returns:
            List of church entities
        """
        churches = await self.church_repository.find_all(
            parent_church_id=parent_church_id,
            search_term=search_term,
            skip=skip,
            limit=limit,
        )

        return churches


class GetChurchMembersUseCase:
    """Use case for retrieving church members."""

    def __init__(
        self, church_repository: IChurchRepository, member_repository: IMemberRepository
    ):
        self.church_repository = church_repository
        self.member_repository = member_repository

    async def execute(
        self, church_id: int, active_only: bool = True, skip: int = 0, limit: int = 100
    ) -> List[Member]:
        """
        Get members of a specific church.

        Args:
            church_id: ID of the church
            active_only: Whether to include only active members
            skip: Number of records to skip
            limit: Maximum number of records to return

        Returns:
            List of member entities

        Raises:
            NotFoundError: If church doesn't exist
        """
        # Verify church exists
        church = await self.church_repository.find_by_id(church_id)
        if not church:
            raise NotFoundError(
                "Church not found", resource_type="Church", resource_id=church_id
            )

        # Get church members
        members = await self.member_repository.find_by_church_id(
            church_id=church_id, active_only=active_only, skip=skip, limit=limit
        )

        return members


class DeleteChurchUseCase:
    """Use case for deleting a church."""

    def __init__(
        self,
        church_repository: IChurchRepository,
        member_repository: IMemberRepository,
        membership_service: MembershipService,
    ):
        self.church_repository = church_repository
        self.member_repository = member_repository
        self.membership_service = membership_service

    async def execute(self, church_id: int, deleted_by: int) -> bool:
        """
        Delete a church.

        Args:
            church_id: ID of church to delete
            deleted_by: ID of user performing deletion

        Returns:
            True if deletion was successful

        Raises:
            NotFoundError: If church doesn't exist
            BusinessRuleViolationError: If church has active members or branches
        """
        # Get church
        church = await self.church_repository.find_by_id(church_id)
        if not church:
            raise NotFoundError(
                "Church not found", resource_type="Church", resource_id=church_id
            )

        # Check for active members
        active_members = await self.member_repository.find_by_church_id(
            church_id=church_id, active_only=True, limit=1
        )

        if active_members:
            raise BusinessRuleViolationError(
                "Cannot delete church with active members",
                rule_name="church_deletion_with_members",
            )

        # Check for branch churches
        branch_churches = await self.church_repository.find_all(
            parent_church_id=church_id, limit=1
        )

        if branch_churches:
            raise BusinessRuleViolationError(
                "Cannot delete church with branch locations",
                rule_name="church_deletion_with_branches",
            )

        # Delete church
        success = await self.church_repository.delete(church_id)

        return success


class TransferMemberToChurchUseCase:
    """Use case for transferring a member to another church."""

    def __init__(
        self,
        church_repository: IChurchRepository,
        member_repository: IMemberRepository,
        membership_service: MembershipService,
    ):
        self.church_repository = church_repository
        self.member_repository = member_repository
        self.membership_service = membership_service

    async def execute(
        self,
        member_id: int,
        from_church_id: int,
        to_church_id: int,
        transferred_by: int,
        transfer_reason: Optional[str] = None,
    ) -> Member:
        """
        Transfer a member from one church to another.

        Args:
            member_id: ID of member to transfer
            from_church_id: ID of current church
            to_church_id: ID of destination church
            transfer_reason: Reason for transfer
            transferred_by: ID of user performing transfer

        Returns:
            Updated member entity

        Raises:
            NotFoundError: If member or churches don't exist
            BusinessRuleViolationError: If transfer is not allowed
        """
        # Get member
        member = await self.member_repository.find_by_id(member_id)
        if not member:
            raise NotFoundError(
                "Member not found", resource_type="Member", resource_id=member_id
            )

        # Verify member belongs to from_church
        if member.church_id != from_church_id:
            raise BusinessRuleViolationError(
                "Member does not belong to the specified church",
                rule_name="member_transfer_church_mismatch",
            )

        # Verify destination church exists
        to_church = await self.church_repository.find_by_id(to_church_id)
        if not to_church:
            raise NotFoundError(
                "Destination church not found",
                resource_type="Church",
                resource_id=to_church_id,
            )

        # Verify source church exists
        from_church = await self.church_repository.find_by_id(from_church_id)
        if not from_church:
            raise NotFoundError(
                "Source church not found",
                resource_type="Church",
                resource_id=from_church_id,
            )

        # Perform transfer using domain service
        transferred_member = await self.membership_service.transfer_member(
            member=member,
            from_church=from_church,
            to_church=to_church,
            transfer_reason=transfer_reason,
            transferred_by=transferred_by,
        )

        # Update member in repository
        updated_member = await self.member_repository.update(transferred_member)

        return updated_member
