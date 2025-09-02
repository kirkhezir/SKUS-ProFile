"""
SQLAlchemy repository implementations.
Provides concrete implementations of domain repository interfaces.
"""

from datetime import datetime
from typing import Any, Dict, List, Optional

from sqlalchemy import and_, asc, delete, desc, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from app.domain.entities.activity import Activity
from app.domain.entities.church import Church
from app.domain.entities.event import Event, EventStatus
from app.domain.entities.member import Member, MembershipStatus
from app.domain.entities.user import User
from app.domain.repositories.interfaces import (
    IActivityRepository,
    IChurchRepository,
    IEventRepository,
    IMemberRepository,
    IUserRepository,
)

from ..connection import get_database_session
from ..models import (
    ActivityModel,
    ChurchModel,
    EventModel,
    MemberModel,
    RoleModel,
    UserModel,
    event_attendance,
    user_roles,
)


class BaseRepository:
    """Base repository with common functionality."""

    def __init__(self, session: AsyncSession):
        self.session = session


class UserRepository(BaseRepository, IUserRepository):
    """SQLAlchemy implementation of user repository."""

    async def create(self, user: User) -> User:
        """Create a new user."""
        user_model = UserModel(
            email=user.email,
            username=user.username,
            password_hash=user.password_hash,
            first_name=user.first_name,
            last_name=user.last_name,
            is_active=user.is_active,
            is_verified=user.is_verified,
            last_login=user.last_login,
            created_at=user.created_at,
            updated_at=user.updated_at,
        )

        self.session.add(user_model)
        await self.session.flush()
        await self.session.refresh(user_model)

        return self._model_to_entity(user_model)

    async def find_by_id(self, user_id: int) -> Optional[User]:
        """Find user by ID."""
        stmt = select(UserModel).where(UserModel.id == user_id)
        result = await self.session.execute(stmt)
        user_model = result.scalar_one_or_none()

        return self._model_to_entity(user_model) if user_model else None

    async def find_by_email(self, email: str) -> Optional[User]:
        """Find user by email."""
        stmt = select(UserModel).where(UserModel.email == email)
        result = await self.session.execute(stmt)
        user_model = result.scalar_one_or_none()

        return self._model_to_entity(user_model) if user_model else None

    async def find_by_username(self, username: str) -> Optional[User]:
        """Find user by username."""
        stmt = select(UserModel).where(UserModel.username == username)
        result = await self.session.execute(stmt)
        user_model = result.scalar_one_or_none()

        return self._model_to_entity(user_model) if user_model else None

    async def update(self, user: User) -> User:
        """Update user."""
        stmt = (
            update(UserModel)
            .where(UserModel.id == user.id)
            .values(
                email=user.email,
                username=user.username,
                password_hash=user.password_hash,
                first_name=user.first_name,
                last_name=user.last_name,
                is_active=user.is_active,
                is_verified=user.is_verified,
                last_login=user.last_login,
                password_reset_token=user.password_reset_token,
                password_reset_expires=user.password_reset_expires,
                verification_token=user.verification_token,
                verification_expires=user.verification_expires,
                updated_at=datetime.utcnow(),
            )
        )

        await self.session.execute(stmt)
        return await self.find_by_id(user.id)

    async def delete(self, user_id: int) -> bool:
        """Delete user."""
        stmt = delete(UserModel).where(UserModel.id == user_id)
        result = await self.session.execute(stmt)
        return result.rowcount > 0

    async def find_all(
        self, skip: int = 0, limit: int = 100, active_only: bool = True
    ) -> List[User]:
        """Find all users."""
        stmt = select(UserModel)

        if active_only:
            stmt = stmt.where(UserModel.is_active == True)

        stmt = stmt.offset(skip).limit(limit)
        result = await self.session.execute(stmt)
        user_models = result.scalars().all()

        return [self._model_to_entity(model) for model in user_models]

    def _model_to_entity(self, model: UserModel) -> User:
        """Convert model to entity."""
        return User(
            id=model.id,
            email=model.email,
            username=model.username,
            password_hash=model.password_hash,
            first_name=model.first_name,
            last_name=model.last_name,
            is_active=model.is_active,
            is_verified=model.is_verified,
            last_login=model.last_login,
            password_reset_token=model.password_reset_token,
            password_reset_expires=model.password_reset_expires,
            verification_token=model.verification_token,
            verification_expires=model.verification_expires,
            created_at=model.created_at,
            updated_at=model.updated_at,
        )


class MemberRepository(BaseRepository, IMemberRepository):
    """SQLAlchemy implementation of member repository."""

    async def create(self, member: Member) -> Member:
        """Create a new member."""
        member_model = MemberModel(
            user_id=member.user_id,
            church_id=member.church_id,
            first_name=member.first_name,
            last_name=member.last_name,
            email=member.email,
            phone=member.phone,
            address=member.address,
            date_of_birth=member.date_of_birth,
            gender=member.gender,
            marital_status=member.marital_status,
            occupation=member.occupation,
            emergency_contact_name=member.emergency_contact_name,
            emergency_contact_phone=member.emergency_contact_phone,
            baptism_date=member.baptism_date,
            baptism_location=member.baptism_location,
            membership_date=member.membership_date,
            status=member.status,
            profile_image_url=member.profile_image_url,
            notes=member.notes,
            engagement_score=member.engagement_score,
            last_activity_date=member.last_activity_date,
            created_by=member.created_by,
            created_at=member.created_at,
            updated_at=member.updated_at,
        )

        self.session.add(member_model)
        await self.session.flush()
        await self.session.refresh(member_model)

        return self._model_to_entity(member_model)

    async def find_by_id(self, member_id: int) -> Optional[Member]:
        """Find member by ID."""
        stmt = select(MemberModel).where(MemberModel.id == member_id)
        result = await self.session.execute(stmt)
        member_model = result.scalar_one_or_none()

        return self._model_to_entity(member_model) if member_model else None

    async def find_by_email(self, email: str) -> Optional[Member]:
        """Find member by email."""
        stmt = select(MemberModel).where(MemberModel.email == email)
        result = await self.session.execute(stmt)
        member_model = result.scalar_one_or_none()

        return self._model_to_entity(member_model) if member_model else None

    async def find_by_church_id(
        self,
        church_id: int,
        active_only: bool = True,
        skip: int = 0,
        limit: int = 100,
        created_after: Optional[datetime] = None,
    ) -> List[Member]:
        """Find members by church ID."""
        stmt = select(MemberModel).where(MemberModel.church_id == church_id)

        if active_only:
            stmt = stmt.where(MemberModel.status == MembershipStatus.ACTIVE)

        if created_after:
            stmt = stmt.where(MemberModel.created_at >= created_after)

        stmt = (
            stmt.offset(skip)
            .limit(limit)
            .order_by(MemberModel.last_name, MemberModel.first_name)
        )
        result = await self.session.execute(stmt)
        member_models = result.scalars().all()

        return [self._model_to_entity(model) for model in member_models]

    async def search_members(
        self,
        search_term: str,
        church_id: Optional[int] = None,
        status: Optional[MembershipStatus] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Member]:
        """Search members."""
        stmt = select(MemberModel)

        # Search in name and email
        search_filter = or_(
            MemberModel.first_name.ilike(f"%{search_term}%"),
            MemberModel.last_name.ilike(f"%{search_term}%"),
            MemberModel.email.ilike(f"%{search_term}%"),
        )
        stmt = stmt.where(search_filter)

        if church_id:
            stmt = stmt.where(MemberModel.church_id == church_id)

        if status:
            stmt = stmt.where(MemberModel.status == status)

        stmt = (
            stmt.offset(skip)
            .limit(limit)
            .order_by(MemberModel.last_name, MemberModel.first_name)
        )
        result = await self.session.execute(stmt)
        member_models = result.scalars().all()

        return [self._model_to_entity(model) for model in member_models]

    async def update(self, member: Member) -> Member:
        """Update member."""
        stmt = (
            update(MemberModel)
            .where(MemberModel.id == member.id)
            .values(
                user_id=member.user_id,
                church_id=member.church_id,
                first_name=member.first_name,
                last_name=member.last_name,
                email=member.email,
                phone=member.phone,
                address=member.address,
                date_of_birth=member.date_of_birth,
                gender=member.gender,
                marital_status=member.marital_status,
                occupation=member.occupation,
                emergency_contact_name=member.emergency_contact_name,
                emergency_contact_phone=member.emergency_contact_phone,
                baptism_date=member.baptism_date,
                baptism_location=member.baptism_location,
                membership_date=member.membership_date,
                status=member.status,
                profile_image_url=member.profile_image_url,
                notes=member.notes,
                engagement_score=member.engagement_score,
                last_activity_date=member.last_activity_date,
                updated_at=datetime.utcnow(),
            )
        )

        await self.session.execute(stmt)
        return await self.find_by_id(member.id)

    async def delete(self, member_id: int) -> bool:
        """Delete member."""
        stmt = delete(MemberModel).where(MemberModel.id == member_id)
        result = await self.session.execute(stmt)
        return result.rowcount > 0

    async def find_all(self, skip: int = 0, limit: int = 100) -> List[Member]:
        """Find all members."""
        stmt = (
            select(MemberModel)
            .offset(skip)
            .limit(limit)
            .order_by(MemberModel.last_name, MemberModel.first_name)
        )
        result = await self.session.execute(stmt)
        member_models = result.scalars().all()

        return [self._model_to_entity(model) for model in member_models]

    def _model_to_entity(self, model: MemberModel) -> Member:
        """Convert model to entity."""
        return Member(
            id=model.id,
            user_id=model.user_id,
            church_id=model.church_id,
            first_name=model.first_name,
            last_name=model.last_name,
            email=model.email,
            phone=model.phone,
            address=model.address,
            date_of_birth=model.date_of_birth,
            gender=model.gender,
            marital_status=model.marital_status,
            occupation=model.occupation,
            emergency_contact_name=model.emergency_contact_name,
            emergency_contact_phone=model.emergency_contact_phone,
            baptism_date=model.baptism_date,
            baptism_location=model.baptism_location,
            membership_date=model.membership_date,
            status=model.status,
            profile_image_url=model.profile_image_url,
            notes=model.notes,
            engagement_score=(
                float(model.engagement_score) if model.engagement_score else 0.0
            ),
            last_activity_date=model.last_activity_date,
            created_by=model.created_by,
            created_at=model.created_at,
            updated_at=model.updated_at,
        )


class ChurchRepository(BaseRepository, IChurchRepository):
    """SQLAlchemy implementation of church repository."""

    async def create(self, church: Church) -> Church:
        """Create a new church."""
        church_model = ChurchModel(
            name=church.name,
            address=church.address,
            phone=church.phone,
            email=church.email,
            pastor_name=church.pastor_name,
            parent_church_id=church.parent_church_id,
            is_active=church.is_active,
            created_at=church.created_at,
            updated_at=church.updated_at,
        )

        self.session.add(church_model)
        await self.session.flush()
        await self.session.refresh(church_model)

        return self._model_to_entity(church_model)

    async def find_by_id(self, church_id: int) -> Optional[Church]:
        """Find church by ID."""
        stmt = select(ChurchModel).where(ChurchModel.id == church_id)
        result = await self.session.execute(stmt)
        church_model = result.scalar_one_or_none()

        return self._model_to_entity(church_model) if church_model else None

    async def find_by_name(self, name: str) -> Optional[Church]:
        """Find church by name."""
        stmt = select(ChurchModel).where(ChurchModel.name == name)
        result = await self.session.execute(stmt)
        church_model = result.scalar_one_or_none()

        return self._model_to_entity(church_model) if church_model else None

    async def find_all(
        self,
        parent_church_id: Optional[int] = None,
        search_term: Optional[str] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Church]:
        """Find all churches."""
        stmt = select(ChurchModel).where(ChurchModel.is_active == True)

        if parent_church_id is not None:
            stmt = stmt.where(ChurchModel.parent_church_id == parent_church_id)

        if search_term:
            search_filter = or_(
                ChurchModel.name.ilike(f"%{search_term}%"),
                ChurchModel.address.ilike(f"%{search_term}%"),
            )
            stmt = stmt.where(search_filter)

        stmt = stmt.offset(skip).limit(limit).order_by(ChurchModel.name)
        result = await self.session.execute(stmt)
        church_models = result.scalars().all()

        return [self._model_to_entity(model) for model in church_models]

    async def update(self, church: Church) -> Church:
        """Update church."""
        stmt = (
            update(ChurchModel)
            .where(ChurchModel.id == church.id)
            .values(
                name=church.name,
                address=church.address,
                phone=church.phone,
                email=church.email,
                pastor_name=church.pastor_name,
                parent_church_id=church.parent_church_id,
                is_active=church.is_active,
                updated_at=datetime.utcnow(),
            )
        )

        await self.session.execute(stmt)
        return await self.find_by_id(church.id)

    async def delete(self, church_id: int) -> bool:
        """Delete church."""
        stmt = delete(ChurchModel).where(ChurchModel.id == church_id)
        result = await self.session.execute(stmt)
        return result.rowcount > 0

    def _model_to_entity(self, model: ChurchModel) -> Church:
        """Convert model to entity."""
        return Church(
            id=model.id,
            name=model.name,
            address=model.address,
            phone=model.phone,
            email=model.email,
            pastor_name=model.pastor_name,
            parent_church_id=model.parent_church_id,
            is_active=model.is_active,
            created_at=model.created_at,
            updated_at=model.updated_at,
        )


class EventRepository(BaseRepository, IEventRepository):
    """SQLAlchemy implementation of event repository."""

    async def create(self, event: Event) -> Event:
        """Create a new event."""
        event_model = EventModel(
            title=event.title,
            description=event.description,
            event_date=event.event_date,
            location=event.location,
            church_id=event.church_id,
            max_attendees=event.max_attendees,
            registration_required=event.registration_required,
            registration_deadline=event.registration_deadline,
            status=event.status,
            cancellation_reason=event.cancellation_reason,
            created_by=event.created_by,
            created_at=event.created_at,
            updated_at=event.updated_at,
        )

        self.session.add(event_model)
        await self.session.flush()
        await self.session.refresh(event_model)

        return self._model_to_entity(event_model)

    async def find_by_id(self, event_id: int) -> Optional[Event]:
        """Find event by ID."""
        stmt = select(EventModel).where(EventModel.id == event_id)
        result = await self.session.execute(stmt)
        event_model = result.scalar_one_or_none()

        return self._model_to_entity(event_model) if event_model else None

    async def find_all(
        self,
        church_id: Optional[int] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        upcoming_only: bool = True,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Event]:
        """Find all events."""
        stmt = select(EventModel)

        if church_id:
            stmt = stmt.where(EventModel.church_id == church_id)

        if upcoming_only:
            stmt = stmt.where(EventModel.event_date >= datetime.utcnow())

        if start_date:
            stmt = stmt.where(EventModel.event_date >= start_date)

        if end_date:
            stmt = stmt.where(EventModel.event_date <= end_date)

        stmt = stmt.offset(skip).limit(limit).order_by(EventModel.event_date)
        result = await self.session.execute(stmt)
        event_models = result.scalars().all()

        return [self._model_to_entity(model) for model in event_models]

    async def update(self, event: Event) -> Event:
        """Update event."""
        stmt = (
            update(EventModel)
            .where(EventModel.id == event.id)
            .values(
                title=event.title,
                description=event.description,
                event_date=event.event_date,
                location=event.location,
                max_attendees=event.max_attendees,
                registration_required=event.registration_required,
                registration_deadline=event.registration_deadline,
                status=event.status,
                cancellation_reason=event.cancellation_reason,
                updated_at=datetime.utcnow(),
            )
        )

        await self.session.execute(stmt)
        return await self.find_by_id(event.id)

    async def delete(self, event_id: int) -> bool:
        """Delete event."""
        stmt = delete(EventModel).where(EventModel.id == event_id)
        result = await self.session.execute(stmt)
        return result.rowcount > 0

    def _model_to_entity(self, model: EventModel) -> Event:
        """Convert model to entity."""
        return Event(
            id=model.id,
            title=model.title,
            description=model.description,
            event_date=model.event_date,
            location=model.location,
            church_id=model.church_id,
            max_attendees=model.max_attendees,
            registration_required=model.registration_required,
            registration_deadline=model.registration_deadline,
            status=model.status,
            cancellation_reason=model.cancellation_reason,
            created_by=model.created_by,
            created_at=model.created_at,
            updated_at=model.updated_at,
        )


class ActivityRepository(BaseRepository, IActivityRepository):
    """SQLAlchemy implementation of activity repository."""

    async def create(self, activity: Activity) -> Activity:
        """Create a new activity."""
        activity_model = ActivityModel(
            member_id=activity.member_id,
            church_id=activity.church_id,
            event_id=activity.event_id,
            activity_type=activity.activity_type,
            description=activity.description,
            activity_date=activity.activity_date,
            metadata=activity.metadata,
            logged_by=activity.logged_by,
            created_at=activity.created_at,
        )

        self.session.add(activity_model)
        await self.session.flush()
        await self.session.refresh(activity_model)

        return self._model_to_entity(activity_model)

    async def find_by_id(self, activity_id: int) -> Optional[Activity]:
        """Find activity by ID."""
        stmt = select(ActivityModel).where(ActivityModel.id == activity_id)
        result = await self.session.execute(stmt)
        activity_model = result.scalar_one_or_none()

        return self._model_to_entity(activity_model) if activity_model else None

    async def find_by_member_id(
        self,
        member_id: int,
        activity_type: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Activity]:
        """Find activities by member ID."""
        stmt = select(ActivityModel).where(ActivityModel.member_id == member_id)

        if activity_type:
            stmt = stmt.where(ActivityModel.activity_type == activity_type)

        if start_date:
            stmt = stmt.where(ActivityModel.activity_date >= start_date)

        if end_date:
            stmt = stmt.where(ActivityModel.activity_date <= end_date)

        stmt = (
            stmt.offset(skip).limit(limit).order_by(desc(ActivityModel.activity_date))
        )
        result = await self.session.execute(stmt)
        activity_models = result.scalars().all()

        return [self._model_to_entity(model) for model in activity_models]

    async def find_by_church_id(
        self,
        church_id: int,
        activity_type: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Activity]:
        """Find activities by church ID."""
        stmt = select(ActivityModel).where(ActivityModel.church_id == church_id)

        if activity_type:
            stmt = stmt.where(ActivityModel.activity_type == activity_type)

        if start_date:
            stmt = stmt.where(ActivityModel.activity_date >= start_date)

        if end_date:
            stmt = stmt.where(ActivityModel.activity_date <= end_date)

        stmt = (
            stmt.offset(skip).limit(limit).order_by(desc(ActivityModel.activity_date))
        )
        result = await self.session.execute(stmt)
        activity_models = result.scalars().all()

        return [self._model_to_entity(model) for model in activity_models]

    async def find_by_event_id(
        self, event_id: int, activity_type: Optional[str] = None
    ) -> List[Activity]:
        """Find activities by event ID."""
        stmt = select(ActivityModel).where(ActivityModel.event_id == event_id)

        if activity_type:
            stmt = stmt.where(ActivityModel.activity_type == activity_type)

        stmt = stmt.order_by(desc(ActivityModel.activity_date))
        result = await self.session.execute(stmt)
        activity_models = result.scalars().all()

        return [self._model_to_entity(model) for model in activity_models]

    async def find_all(
        self,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Activity]:
        """Find all activities."""
        stmt = select(ActivityModel)

        if start_date:
            stmt = stmt.where(ActivityModel.activity_date >= start_date)

        if end_date:
            stmt = stmt.where(ActivityModel.activity_date <= end_date)

        stmt = (
            stmt.offset(skip).limit(limit).order_by(desc(ActivityModel.activity_date))
        )
        result = await self.session.execute(stmt)
        activity_models = result.scalars().all()

        return [self._model_to_entity(model) for model in activity_models]

    def _model_to_entity(self, model: ActivityModel) -> Activity:
        """Convert model to entity."""
        return Activity(
            id=model.id,
            member_id=model.member_id,
            church_id=model.church_id,
            event_id=model.event_id,
            activity_type=model.activity_type,
            description=model.description,
            activity_date=model.activity_date,
            metadata=model.metadata,
            logged_by=model.logged_by,
            created_at=model.created_at,
        )
