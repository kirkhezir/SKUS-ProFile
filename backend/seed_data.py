"""
Seed data script for development and testing environments.
"""

import asyncio
from datetime import datetime, date
from sqlalchemy.orm import Session

from app.infrastructure.database.database import get_db
from app.infrastructure.database.models import (
    UserModel,
    ChurchModel,
    MemberModel,
    EventModel,
)
from app.infrastructure.security.jwt_service import JWTAuthenticationService


def create_seed_data(db: Session):
    """Create seed data for development and testing."""

    jwt_service = JWTAuthenticationService()

    # Check if data already exists
    existing_churches = db.query(ChurchModel).count()
    if existing_churches > 0:
        print("⚠️  Seed data already exists. Skipping creation.")
        return

    # Create churches
    churches = [
        ChurchModel(
            name="Grace Community Church",
            address="123 Main St, Springfield, IL 62701",
            phone="(555) 123-4567",
            email="info@gracecommunity.org",
            pastor_name="Pastor John Smith",
            is_active=True,
        ),
        ChurchModel(
            name="First Baptist Church",
            address="456 Oak Ave, Springfield, IL 62702",
            phone="(555) 234-5678",
            email="office@firstbaptist.org",
            pastor_name="Pastor Mary Johnson",
            is_active=True,
        ),
        ChurchModel(
            name="St. Mary's Catholic Church",
            address="789 Pine St, Springfield, IL 62703",
            phone="(555) 345-6789",
            pastor_name="Father Michael Brown",
            is_active=True,
        ),
    ]

    for church in churches:
        db.add(church)
    db.commit()

    # Create users
    users = [
        UserModel(
            username="admin",
            email="admin@memberhub.com",
            password_hash=jwt_service.hash_password("admin123"),
            first_name="System",
            last_name="Administrator",
            role="SUPER_ADMIN",
            is_active=True,
            church_id=churches[0].id,
        ),
        UserModel(
            username="pastor.john",
            email="john.smith@gracecommunity.org",
            password_hash=jwt_service.hash_password("pastor123"),
            first_name="John",
            last_name="Smith",
            role="PASTOR",
            is_active=True,
            church_id=churches[0].id,
        ),
        UserModel(
            username="admin.sarah",
            email="sarah.johnson@gracecommunity.org",
            password_hash=jwt_service.hash_password("admin123"),
            first_name="Sarah",
            last_name="Johnson",
            role="CHURCH_ADMIN",
            is_active=True,
            church_id=churches[0].id,
        ),
        UserModel(
            username="member.mike",
            email="mike.davis@gmail.com",
            password_hash=jwt_service.hash_password("member123"),
            first_name="Mike",
            last_name="Davis",
            role="MEMBER",
            is_active=True,
            church_id=churches[0].id,
        ),
    ]

    for user in users:
        db.add(user)
    db.commit()

    # Create members
    members = [
        MemberModel(
            first_name="John",
            last_name="Smith",
            email="john.smith@gracecommunity.org",
            phone="(555) 111-2222",
            address="123 Elm St, Springfield, IL 62701",
            date_of_birth=datetime(1975, 6, 15),
            membership_date=datetime(2020, 1, 15),
            status="ACTIVE",
            baptism_date=datetime(2020, 3, 1),
            occupation="Pastor",
            emergency_contact_name="Mary Smith",
            emergency_contact_phone="(555) 111-3333",
            notes="Lead Pastor",
            church_id=churches[0].id,
            created_by=users[0].id,
        ),
        MemberModel(
            first_name="Sarah",
            last_name="Johnson",
            email="sarah.johnson@gracecommunity.org",
            phone="(555) 222-3333",
            address="456 Maple Ave, Springfield, IL 62701",
            date_of_birth=datetime(1985, 9, 22),
            membership_date=datetime(2019, 5, 10),
            status="ACTIVE",
            baptism_date=datetime(2019, 6, 15),
            occupation="Church Administrator",
            emergency_contact_name="Tom Johnson",
            emergency_contact_phone="(555) 222-4444",
            notes="Church Administrator and Worship Leader",
            church_id=churches[0].id,
            created_by=users[0].id,
        ),
        MemberModel(
            first_name="Mike",
            last_name="Davis",
            email="mike.davis@gmail.com",
            phone="(555) 333-4444",
            address="789 Oak St, Springfield, IL 62701",
            date_of_birth=datetime(1992, 3, 8),
            membership_date=datetime(2021, 8, 20),
            status="ACTIVE",
            baptism_date=datetime(2021, 10, 3),
            occupation="Software Engineer",
            emergency_contact_name="Lisa Davis",
            emergency_contact_phone="(555) 333-5555",
            notes="Youth group volunteer",
            church_id=churches[0].id,
            created_by=users[0].id,
        ),
        MemberModel(
            first_name="Emma",
            last_name="Wilson",
            email="emma.wilson@email.com",
            phone="(555) 444-5555",
            address="321 Pine St, Springfield, IL 62701",
            date_of_birth=datetime(1988, 11, 12),
            membership_date=datetime(2018, 2, 14),
            status="ACTIVE",
            baptism_date=datetime(2018, 4, 1),
            occupation="Teacher",
            emergency_contact_name="James Wilson",
            emergency_contact_phone="(555) 444-6666",
            notes="Children's ministry leader",
            church_id=churches[0].id,
            created_by=users[0].id,
        ),
        MemberModel(
            first_name="David",
            last_name="Brown",
            email="david.brown@email.com",
            phone="(555) 555-6666",
            address="654 Cedar Ave, Springfield, IL 62701",
            date_of_birth=datetime(1970, 7, 25),
            membership_date=datetime(2015, 9, 5),
            status="ACTIVE",
            baptism_date=datetime(2015, 11, 22),
            occupation="Accountant",
            emergency_contact_name="Susan Brown",
            emergency_contact_phone="(555) 555-7777",
            notes="Finance committee member",
            church_id=churches[0].id,
            created_by=users[0].id,
        ),
    ]

    for member in members:
        db.add(member)
    db.commit()

    # Create events
    events = [
        EventModel(
            title="Sunday Worship Service",
            description="Weekly worship service with sermon, music, and fellowship",
            event_date=datetime(2024, 1, 7, 10, 0),  # Next Sunday
            location="Main Sanctuary",
            max_attendees=400,
            registration_required=False,
            status="SCHEDULED",
            church_id=churches[0].id,
            created_by=users[0].id,
        ),
        EventModel(
            title="Wednesday Bible Study",
            description="Midweek Bible study and prayer meeting",
            event_date=datetime(2024, 1, 10, 19, 0),  # Next Wednesday
            location="Fellowship Hall",
            max_attendees=100,
            registration_required=False,
            status="SCHEDULED",
            church_id=churches[0].id,
            created_by=users[0].id,
        ),
        EventModel(
            title="Youth Group Meeting",
            description="Youth fellowship and activities for ages 13-18",
            event_date=datetime(2024, 1, 12, 18, 30),  # Next Friday
            location="Youth Room",
            max_attendees=50,
            registration_required=True,
            registration_deadline=datetime(2024, 1, 11, 17, 0),
            status="SCHEDULED",
            church_id=churches[0].id,
            created_by=users[0].id,
        ),
    ]

    for event in events:
        db.add(event)
    db.commit()

    print("✅ Seed data created successfully!")
    print(f"Created {len(churches)} churches")
    print(f"Created {len(users)} users")
    print(f"Created {len(members)} members")
    print(f"Created {len(events)} events")


def main():
    """Main function to run seed data creation."""
    print("🌱 Creating seed data...")

    # Get database session
    db_gen = get_db()
    db = next(db_gen)

    try:
        create_seed_data(db)
    except Exception as e:
        print(f"❌ Error creating seed data: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    main()
