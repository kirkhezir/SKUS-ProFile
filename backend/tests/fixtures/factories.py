"""
Factory classes for creating test data using Factory Boy.
"""

from datetime import date, datetime

import factory
import factory.fuzzy
from faker import Faker

from app.infrastructure.database.models import (
    ChurchModel,
    EventModel,
    MemberModel,
    UserModel,
)

fake = Faker()


class ChurchFactory(factory.alchemy.SQLAlchemyModelFactory):
    """Factory for creating Church test data."""

    class Meta:
        model = ChurchModel
        sqlalchemy_session_persistence = "commit"

    name = factory.Faker("company")
    address = factory.Faker("address")
    phone = factory.Faker("phone_number")
    email = factory.Faker("email")
    website = factory.Faker("url")
    denomination = factory.fuzzy.FuzzyChoice(
        [
            "Baptist",
            "Methodist",
            "Presbyterian",
            "Catholic",
            "Lutheran",
            "Pentecostal",
            "Non-denominational",
        ]
    )
    founded_year = factory.fuzzy.FuzzyInteger(1800, 2023)
    capacity = factory.fuzzy.FuzzyInteger(50, 2000)
    is_active = True
    created_at = factory.LazyFunction(datetime.utcnow)
    updated_at = factory.LazyFunction(datetime.utcnow)


class UserFactory(factory.alchemy.SQLAlchemyModelFactory):
    """Factory for creating User test data."""

    class Meta:
        model = UserModel
        sqlalchemy_session_persistence = "commit"

    username = factory.Sequence(lambda n: f"user{n}")
    email = factory.Faker("email")
    password_hash = (
        "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewFaVQy/KVFfqrki"  # "password"
    )
    first_name = factory.Faker("first_name")
    last_name = factory.Faker("last_name")
    role = factory.fuzzy.FuzzyChoice(["MEMBER", "STAFF", "PASTOR", "CHURCH_ADMIN"])
    is_active = True
    church_id = factory.SubFactory(ChurchFactory)
    created_at = factory.LazyFunction(datetime.utcnow)
    updated_at = factory.LazyFunction(datetime.utcnow)
    last_login = factory.LazyFunction(datetime.utcnow)


class MemberFactory(factory.alchemy.SQLAlchemyModelFactory):
    """Factory for creating Member test data."""

    class Meta:
        model = MemberModel
        sqlalchemy_session_persistence = "commit"

    first_name = factory.Faker("first_name")
    last_name = factory.Faker("last_name")
    email = factory.Faker("email")
    phone = factory.Faker("phone_number")
    address = factory.Faker("address")
    date_of_birth = factory.Faker("date_of_birth", minimum_age=18, maximum_age=90)
    membership_date = factory.Faker("date_between", start_date="-5y", end_date="today")
    membership_status = factory.fuzzy.FuzzyChoice(
        ["ACTIVE", "INACTIVE", "VISITOR", "PENDING"]
    )
    baptism_date = factory.LazyAttribute(
        lambda obj: (
            fake.date_between(start_date=obj.membership_date, end_date="today")
            if fake.boolean(chance_of_getting_true=70)
            else None
        )
    )
    occupation = factory.Faker("job")
    emergency_contact_name = factory.Faker("name")
    emergency_contact_phone = factory.Faker("phone_number")
    notes = factory.Faker("text", max_nb_chars=200)
    is_active = True
    church_id = factory.SubFactory(ChurchFactory)
    created_at = factory.LazyFunction(datetime.utcnow)
    updated_at = factory.LazyFunction(datetime.utcnow)


class EventFactory(factory.alchemy.SQLAlchemyModelFactory):
    """Factory for creating Event test data."""

    class Meta:
        model = EventModel
        sqlalchemy_session_persistence = "commit"

    title = factory.Faker("sentence", nb_words=4)
    description = factory.Faker("text", max_nb_chars=500)
    event_type = factory.fuzzy.FuzzyChoice(
        [
            "WORSHIP",
            "BIBLE_STUDY",
            "PRAYER",
            "FELLOWSHIP",
            "OUTREACH",
            "YOUTH",
            "CHILDREN",
            "SPECIAL",
        ]
    )
    start_datetime = factory.Faker("future_datetime", end_date="+30d")
    end_datetime = factory.LazyAttribute(
        lambda obj: fake.date_time_between(
            start_date=obj.start_datetime,
            end_date=obj.start_datetime.replace(hour=23, minute=59),
        )
    )
    location = factory.Faker("address")
    capacity = factory.fuzzy.FuzzyInteger(20, 500)
    is_recurring = factory.Faker("boolean", chance_of_getting_true=30)
    recurrence_pattern = factory.LazyAttribute(
        lambda obj: (
            factory.fuzzy.FuzzyChoice(["WEEKLY", "MONTHLY", "YEARLY"]).fuzz()
            if obj.is_recurring
            else None
        )
    )
    is_active = True
    church_id = factory.SubFactory(ChurchFactory)
    created_at = factory.LazyFunction(datetime.utcnow)
    updated_at = factory.LazyFunction(datetime.utcnow)


# Convenient factory functions
def create_test_church(**kwargs):
    """Create a test church with custom attributes."""
    return ChurchFactory(**kwargs)


def create_test_user(**kwargs):
    """Create a test user with custom attributes."""
    return UserFactory(**kwargs)


def create_test_member(**kwargs):
    """Create a test member with custom attributes."""
    return MemberFactory(**kwargs)


def create_test_event(**kwargs):
    """Create a test event with custom attributes."""
    return EventFactory(**kwargs)


def create_test_admin_user(**kwargs):
    """Create a test admin user."""
    defaults = {"role": "SUPER_ADMIN", "username": "admin", "email": "admin@test.com"}
    defaults.update(kwargs)
    return UserFactory(**defaults)


def create_test_member_user(**kwargs):
    """Create a test member user."""
    defaults = {"role": "MEMBER", "username": "member", "email": "member@test.com"}
    defaults.update(kwargs)
    return UserFactory(**defaults)
