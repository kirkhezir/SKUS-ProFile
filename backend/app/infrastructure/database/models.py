"""
SQLAlchemy models for the MemberHub application.
Maps domain entities to database tables.
"""

import enum
from datetime import datetime
from typing import List, Optional

from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    DateTime,
)
from sqlalchemy import Enum as SQLEnum
from sqlalchemy import (
    ForeignKey,
    Integer,
    Numeric,
    String,
    Table,
    Text,
)
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import backref, relationship
from sqlalchemy.sql import func

Base = declarative_base()


class MemberStatus(enum.Enum):
    """Member status enumeration."""

    ACTIVE = "active"
    INACTIVE = "inactive"
    TRANSFERRED = "transferred"
    DECEASED = "deceased"


class UserRole(enum.Enum):
    """User role enumeration."""

    SUPER_ADMIN = "super_admin"
    CHURCH_ADMIN = "church_admin"
    PASTOR = "pastor"
    LEADER = "leader"
    MEMBER = "member"


class EventStatus(enum.Enum):
    """Event status enumeration."""

    SCHEDULED = "scheduled"
    ACTIVE = "active"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


# Association table for user roles
user_roles = Table(
    "user_roles",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id"), primary_key=True),
    Column("role_id", Integer, ForeignKey("roles.id"), primary_key=True),
    Column("church_id", Integer, ForeignKey("churches.id"), nullable=True),
    Column("created_at", DateTime, default=func.now()),
    Column("updated_at", DateTime, default=func.now(), onupdate=func.now()),
)

# Association table for event attendance
event_attendance = Table(
    "event_attendance",
    Base.metadata,
    Column("event_id", Integer, ForeignKey("events.id"), primary_key=True),
    Column("member_id", Integer, ForeignKey("members.id"), primary_key=True),
    Column("registered_at", DateTime, default=func.now()),
    Column("attended_at", DateTime, nullable=True),
    Column("registered_by", Integer, ForeignKey("users.id"), nullable=True),
    Column("recorded_by", Integer, ForeignKey("users.id"), nullable=True),
)


class UserModel(Base):
    """User model for authentication and authorization."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=True)
    password_hash = Column(String(255), nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    role = Column(SQLEnum(UserRole), default=UserRole.MEMBER, nullable=False)
    church_id = Column(Integer, ForeignKey("churches.id"), nullable=True, index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    last_login = Column(DateTime, nullable=True)
    password_reset_token = Column(String(255), nullable=True)
    password_reset_expires = Column(DateTime, nullable=True)
    verification_token = Column(String(255), nullable=True)
    verification_expires = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relationships
    church = relationship("ChurchModel", backref="users")
    roles = relationship("RoleModel", secondary=user_roles, back_populates="users")
    member_profile = relationship(
        "MemberModel",
        foreign_keys="MemberModel.user_id",
        back_populates="user",
        uselist=False,
    )
    created_members = relationship(
        "MemberModel", foreign_keys="MemberModel.created_by", back_populates="creator"
    )
    created_events = relationship(
        "EventModel", foreign_keys="EventModel.created_by", back_populates="creator"
    )
    logged_activities = relationship(
        "ActivityModel", foreign_keys="ActivityModel.logged_by", back_populates="logger"
    )


class RoleModel(Base):
    """Role model for authorization."""

    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(SQLEnum(UserRole), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    permissions = Column(JSON, default=list, nullable=False)
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relationships
    users = relationship("UserModel", secondary=user_roles, back_populates="roles")


class ChurchModel(Base):
    """Church model."""

    __tablename__ = "churches"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), unique=True, nullable=False, index=True)
    address = Column(Text, nullable=False)
    phone = Column(String(20), nullable=True)
    email = Column(String(255), nullable=True)
    pastor_name = Column(String(200), nullable=True)
    parent_church_id = Column(Integer, ForeignKey("churches.id"), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relationships
    parent_church = relationship(
        "ChurchModel", remote_side=[id], backref=backref("branch_churches")
    )
    members = relationship("MemberModel", back_populates="church")
    events = relationship("EventModel", back_populates="church")
    activities = relationship("ActivityModel", back_populates="church")


class MemberModel(Base):
    """Member model."""

    __tablename__ = "members"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, unique=True)
    church_id = Column(Integer, ForeignKey("churches.id"), nullable=False, index=True)
    first_name = Column(String(100), nullable=False, index=True)
    last_name = Column(String(100), nullable=False, index=True)
    email = Column(String(255), nullable=True, index=True)
    phone = Column(String(20), nullable=True)
    address = Column(Text, nullable=True)
    date_of_birth = Column(DateTime, nullable=True)
    gender = Column(String(10), nullable=True)
    marital_status = Column(String(20), nullable=True)
    occupation = Column(String(100), nullable=True)
    emergency_contact_name = Column(String(200), nullable=True)
    emergency_contact_phone = Column(String(20), nullable=True)
    baptism_date = Column(DateTime, nullable=True)
    baptism_location = Column(String(200), nullable=True)
    membership_date = Column(DateTime, nullable=False, default=func.now())
    status = Column(SQLEnum(MemberStatus), default=MemberStatus.ACTIVE, nullable=False)
    profile_image_url = Column(String(500), nullable=True)
    notes = Column(Text, nullable=True)
    engagement_score = Column(Numeric(5, 2), default=0.0, nullable=False)
    last_activity_date = Column(DateTime, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relationships
    user = relationship(
        "UserModel", foreign_keys=[user_id], back_populates="member_profile"
    )
    church = relationship("ChurchModel", back_populates="members")
    creator = relationship(
        "UserModel", foreign_keys=[created_by], back_populates="created_members"
    )
    activities = relationship("ActivityModel", back_populates="member")
    events = relationship(
        "EventModel", secondary=event_attendance, back_populates="attendees"
    )


class EventModel(Base):
    """Event model."""

    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=False)
    event_date = Column(DateTime, nullable=False, index=True)
    location = Column(String(200), nullable=True)
    church_id = Column(Integer, ForeignKey("churches.id"), nullable=False, index=True)
    max_attendees = Column(Integer, nullable=True)
    registration_required = Column(Boolean, default=False, nullable=False)
    registration_deadline = Column(DateTime, nullable=True)
    status = Column(SQLEnum(EventStatus), default=EventStatus.SCHEDULED, nullable=False)
    cancellation_reason = Column(Text, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relationships
    church = relationship("ChurchModel", back_populates="events")
    creator = relationship(
        "UserModel", foreign_keys=[created_by], back_populates="created_events"
    )
    attendees = relationship(
        "MemberModel", secondary=event_attendance, back_populates="events"
    )
    activities = relationship("ActivityModel", back_populates="event")


class ActivityModel(Base):
    """Activity model for tracking member activities."""

    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=False, index=True)
    church_id = Column(Integer, ForeignKey("churches.id"), nullable=False, index=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=True, index=True)
    activity_type = Column(String(50), nullable=False, index=True)
    description = Column(Text, nullable=False)
    activity_date = Column(DateTime, nullable=False, default=func.now(), index=True)
    activity_metadata = Column(JSON, default=dict, nullable=False)
    logged_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=func.now(), nullable=False)

    # Relationships
    member = relationship("MemberModel", back_populates="activities")
    church = relationship("ChurchModel", back_populates="activities")
    event = relationship("EventModel", back_populates="activities")
    logger = relationship(
        "UserModel", foreign_keys=[logged_by], back_populates="logged_activities"
    )
