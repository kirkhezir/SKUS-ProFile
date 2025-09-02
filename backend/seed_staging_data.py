#!/usr/bin/env python3
"""
Phase 3.1 Test Data Seeding Script
Creates comprehensive test data for integration testing
"""

import asyncio
import sqlite3
import hashlib
import json
from datetime import datetime, timedelta
from pathlib import Path
import sys
import os

# Add the backend directory to the path
sys.path.insert(0, os.path.dirname(__file__))

# Import only what we need directly
try:
    from app.core.security import get_password_hash  # type: ignore
except ImportError:
    # Fallback password hashing if import fails
    import bcrypt

    def get_password_hash(password: str) -> str:
        return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


class TestDataSeeder:
    def __init__(self, db_path: str = "staging.db"):
        self.db_path = db_path
        self.connection = None

    def connect(self):
        """Connect to the database"""
        self.connection = sqlite3.connect(self.db_path)
        self.connection.row_factory = sqlite3.Row

    def disconnect(self):
        """Disconnect from the database"""
        if self.connection:
            self.connection.close()

    def execute_sql(self, sql: str, params: tuple = ()):
        """Execute SQL with error handling"""
        try:
            cursor = self.connection.cursor()
            cursor.execute(sql, params)
            self.connection.commit()
            return cursor.lastrowid
        except Exception as e:
            print(f"SQL Error: {e}")
            print(f"SQL: {sql}")
            print(f"Params: {params}")
            raise

    def clear_existing_data(self):
        """Clear existing test data"""
        print("🧹 Clearing existing test data...")

        tables = [
            "members",
            "churches",
            "users",
            "events",
            "contributions",
            "member_events",
            "user_roles",
            "church_members",
        ]

        for table in tables:
            try:
                self.execute_sql(f"DELETE FROM {table}")
                print(f"   Cleared {table}")
            except Exception as e:
                print(f"   Warning: Could not clear {table}: {e}")

    def create_test_churches(self):
        """Create test churches"""
        print("⛪ Creating test churches...")

        churches = [
            {
                "name": "Grace Community Church",
                "address": "123 Faith Street, Cityville, ST 12345",
                "phone": "555-0100",
                "email": "info@gracecommunity.org",
                "website": "https://gracecommunity.org",
                "pastor_name": "Rev. John Smith",
                "denomination": "Non-denominational",
                "established_date": "1985-03-15",
                "is_active": True,
            },
            {
                "name": "First Baptist Church",
                "address": "456 Hope Avenue, Townsburg, ST 12346",
                "phone": "555-0200",
                "email": "contact@firstbaptist.org",
                "website": "https://firstbaptist.org",
                "pastor_name": "Dr. Sarah Johnson",
                "denomination": "Baptist",
                "established_date": "1965-08-20",
                "is_active": True,
            },
            {
                "name": "Unity Methodist Church",
                "address": "789 Unity Road, Villagetown, ST 12347",
                "phone": "555-0300",
                "email": "welcome@unitymethodist.org",
                "website": "https://unitymethodist.org",
                "pastor_name": "Rev. Michael Brown",
                "denomination": "Methodist",
                "established_date": "1972-11-10",
                "is_active": True,
            },
        ]

        church_ids = []
        for church in churches:
            church_id = self.execute_sql(
                """
                INSERT INTO churches (
                    name, address, phone, email, website, pastor_name,
                    denomination, established_date, is_active, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
                (
                    church["name"],
                    church["address"],
                    church["phone"],
                    church["email"],
                    church["website"],
                    church["pastor_name"],
                    church["denomination"],
                    church["established_date"],
                    church["is_active"],
                    datetime.now().isoformat(),
                    datetime.now().isoformat(),
                ),
            )
            church_ids.append(church_id)
            print(f"   Created: {church['name']} (ID: {church_id})")

        return church_ids

    def create_test_users(self, church_ids):
        """Create test users"""
        print("👥 Creating test users...")

        users = [
            {
                "email": "admin@example.com",
                "username": "admin",
                "first_name": "System",
                "last_name": "Administrator",
                "role": "admin",
                "church_id": church_ids[0],
                "is_active": True,
                "is_verified": True,
            },
            {
                "email": "pastor@gracecommunity.org",
                "username": "pastor_john",
                "first_name": "John",
                "last_name": "Smith",
                "role": "pastor",
                "church_id": church_ids[0],
                "is_active": True,
                "is_verified": True,
            },
            {
                "email": "secretary@gracecommunity.org",
                "username": "secretary_mary",
                "first_name": "Mary",
                "last_name": "Williams",
                "role": "staff",
                "church_id": church_ids[0],
                "is_active": True,
                "is_verified": True,
            },
            {
                "email": "volunteer@gracecommunity.org",
                "username": "volunteer_bob",
                "first_name": "Bob",
                "last_name": "Davis",
                "role": "volunteer",
                "church_id": church_ids[0],
                "is_active": True,
                "is_verified": True,
            },
            {
                "email": "member@gracecommunity.org",
                "username": "member_alice",
                "first_name": "Alice",
                "last_name": "Jones",
                "role": "member",
                "church_id": church_ids[0],
                "is_active": True,
                "is_verified": True,
            },
        ]

        # Default password for all test users
        password_hash = get_password_hash("password123")

        user_ids = []
        for user in users:
            user_id = self.execute_sql(
                """
                INSERT INTO users (
                    email, username, hashed_password, first_name, last_name,
                    role, church_id, is_active, is_verified, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
                (
                    user["email"],
                    user["username"],
                    password_hash,
                    user["first_name"],
                    user["last_name"],
                    user["role"],
                    user["church_id"],
                    user["is_active"],
                    user["is_verified"],
                    datetime.now().isoformat(),
                    datetime.now().isoformat(),
                ),
            )
            user_ids.append(user_id)
            print(f"   Created: {user['email']} (Role: {user['role']}, ID: {user_id})")

        return user_ids

    def create_test_members(self, church_ids):
        """Create test members"""
        print("👨‍👩‍👧‍👦 Creating test members...")

        members = []

        # Generate diverse test members
        first_names = [
            "James",
            "Mary",
            "Robert",
            "Patricia",
            "John",
            "Jennifer",
            "Michael",
            "Linda",
            "David",
            "Elizabeth",
            "William",
            "Barbara",
            "Richard",
            "Susan",
            "Joseph",
            "Jessica",
            "Thomas",
            "Sarah",
            "Christopher",
            "Karen",
            "Charles",
            "Nancy",
            "Daniel",
            "Lisa",
            "Matthew",
            "Betty",
            "Anthony",
            "Helen",
            "Mark",
            "Sandra",
            "Donald",
            "Donna",
        ]

        last_names = [
            "Smith",
            "Johnson",
            "Williams",
            "Brown",
            "Jones",
            "Garcia",
            "Miller",
            "Davis",
            "Rodriguez",
            "Martinez",
            "Hernandez",
            "Lopez",
            "Gonzalez",
            "Wilson",
            "Anderson",
            "Thomas",
            "Taylor",
            "Moore",
            "Jackson",
            "Martin",
            "Lee",
            "Perez",
            "Thompson",
            "White",
            "Harris",
            "Sanchez",
            "Clark",
            "Ramirez",
            "Lewis",
            "Robinson",
            "Walker",
            "Young",
        ]

        statuses = ["active", "inactive", "visitor", "new_member"]
        member_types = ["regular", "youth", "senior", "family"]

        import random

        # Create 50 diverse members across all churches
        for i in range(50):
            first_name = random.choice(first_names)
            last_name = random.choice(last_names)
            church_id = random.choice(church_ids)

            member = {
                "first_name": first_name,
                "last_name": last_name,
                "email": f"{first_name.lower()}.{last_name.lower()}@email.com",
                "phone": f"555-{random.randint(1000, 9999)}",
                "address": f"{random.randint(100, 9999)} {random.choice(['Main', 'Oak', 'Pine', 'Elm', 'Maple'])} {random.choice(['St', 'Ave', 'Dr', 'Rd'])}",
                "city": random.choice(["Cityville", "Townsburg", "Villagetown"]),
                "state": "ST",
                "zip_code": f"{random.randint(10000, 99999)}",
                "date_of_birth": (
                    datetime.now() - timedelta(days=random.randint(18 * 365, 80 * 365))
                ).date(),
                "join_date": (
                    datetime.now() - timedelta(days=random.randint(30, 1095))
                ).date(),
                "status": random.choice(statuses),
                "member_type": random.choice(member_types),
                "church_id": church_id,
                "is_active": True,
                "emergency_contact_name": f"{random.choice(first_names)} {random.choice(last_names)}",
                "emergency_contact_phone": f"555-{random.randint(1000, 9999)}",
                "notes": f"Test member created for integration testing - {i+1}",
            }
            members.append(member)

        member_ids = []
        for member in members:
            member_id = self.execute_sql(
                """
                INSERT INTO members (
                    first_name, last_name, email, phone, address, city, state, zip_code,
                    date_of_birth, join_date, status, member_type, church_id, is_active,
                    emergency_contact_name, emergency_contact_phone, notes, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
                (
                    member["first_name"],
                    member["last_name"],
                    member["email"],
                    member["phone"],
                    member["address"],
                    member["city"],
                    member["state"],
                    member["zip_code"],
                    member["date_of_birth"],
                    member["join_date"],
                    member["status"],
                    member["member_type"],
                    member["church_id"],
                    member["is_active"],
                    member["emergency_contact_name"],
                    member["emergency_contact_phone"],
                    member["notes"],
                    datetime.now().isoformat(),
                    datetime.now().isoformat(),
                ),
            )
            member_ids.append(member_id)

        print(f"   Created {len(members)} test members")
        return member_ids

    def create_test_events(self, church_ids):
        """Create test events"""
        print("📅 Creating test events...")

        event_types = ["service", "meeting", "social", "outreach", "study"]
        events = []

        # Create events for the next 3 months
        base_date = datetime.now()

        for i in range(20):
            event_date = base_date + timedelta(days=i * 7 + (i % 3))

            event = {
                "title": f"Test Event {i+1}",
                "description": f"This is a test event for integration testing - Event {i+1}",
                "event_type": event_types[i % len(event_types)],
                "start_datetime": event_date,
                "end_datetime": event_date + timedelta(hours=2),
                "location": f"Room {i+1}",
                "church_id": church_ids[i % len(church_ids)],
                "max_attendees": 50 + (i * 10),
                "is_active": True,
                "requires_registration": i % 2 == 0,
            }
            events.append(event)

        event_ids = []
        for event in events:
            event_id = self.execute_sql(
                """
                INSERT INTO events (
                    title, description, event_type, start_datetime, end_datetime,
                    location, church_id, max_attendees, is_active, requires_registration,
                    created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
                (
                    event["title"],
                    event["description"],
                    event["event_type"],
                    event["start_datetime"].isoformat(),
                    event["end_datetime"].isoformat(),
                    event["location"],
                    event["church_id"],
                    event["max_attendees"],
                    event["is_active"],
                    event["requires_registration"],
                    datetime.now().isoformat(),
                    datetime.now().isoformat(),
                ),
            )
            event_ids.append(event_id)

        print(f"   Created {len(events)} test events")
        return event_ids

    def generate_summary_report(self, church_ids, user_ids, member_ids, event_ids):
        """Generate a summary report of created test data"""
        print("\n📊 Test Data Summary Report")
        print("=" * 50)

        # Count data by church
        for church_id in church_ids:
            cursor = self.connection.cursor()

            # Get church info
            cursor.execute("SELECT name FROM churches WHERE id = ?", (church_id,))
            church_name = cursor.fetchone()[0]

            # Count members
            cursor.execute(
                "SELECT COUNT(*) FROM members WHERE church_id = ?", (church_id,)
            )
            member_count = cursor.fetchone()[0]

            # Count users
            cursor.execute(
                "SELECT COUNT(*) FROM users WHERE church_id = ?", (church_id,)
            )
            user_count = cursor.fetchone()[0]

            # Count events
            cursor.execute(
                "SELECT COUNT(*) FROM events WHERE church_id = ?", (church_id,)
            )
            event_count = cursor.fetchone()[0]

            print(f"\n🏛️ {church_name} (ID: {church_id})")
            print(f"   👥 Members: {member_count}")
            print(f"   🔑 Users: {user_count}")
            print(f"   📅 Events: {event_count}")

        print(f"\n📈 Total Statistics:")
        print(f"   Churches: {len(church_ids)}")
        print(f"   Users: {len(user_ids)}")
        print(f"   Members: {len(member_ids)}")
        print(f"   Events: {len(event_ids)}")

        # Save test data info for integration tests
        test_data_info = {
            "created_at": datetime.now().isoformat(),
            "churches": church_ids,
            "users": user_ids,
            "members": member_ids,
            "events": event_ids,
            "test_credentials": {
                "admin": {"email": "admin@example.com", "password": "password123"},
                "pastor": {
                    "email": "pastor@gracecommunity.org",
                    "password": "password123",
                },
                "staff": {
                    "email": "secretary@gracecommunity.org",
                    "password": "password123",
                },
                "volunteer": {
                    "email": "volunteer@gracecommunity.org",
                    "password": "password123",
                },
                "member": {
                    "email": "member@gracecommunity.org",
                    "password": "password123",
                },
            },
        }

        with open("test_data_info.json", "w") as f:
            json.dump(test_data_info, f, indent=2)

        print(f"\n💾 Test data info saved to: test_data_info.json")

    def seed_all_data(self):
        """Seed all test data"""
        print("🌱 Starting test data seeding for Phase 3.1 Integration Testing")
        print("=" * 70)

        try:
            self.connect()

            # Clear existing data
            self.clear_existing_data()

            # Create test data
            church_ids = self.create_test_churches()
            user_ids = self.create_test_users(church_ids)
            member_ids = self.create_test_members(church_ids)
            event_ids = self.create_test_events(church_ids)

            # Generate report
            self.generate_summary_report(church_ids, user_ids, member_ids, event_ids)

            print(f"\n✅ Test data seeding completed successfully!")
            print(f"Database: {self.db_path}")

        except Exception as e:
            print(f"\n❌ Error during seeding: {e}")
            raise
        finally:
            self.disconnect()


def main():
    """Main function"""
    import argparse

    parser = argparse.ArgumentParser(
        description="Seed test data for Phase 3.1 integration testing"
    )
    parser.add_argument("--db", default="staging.db", help="Database file path")
    parser.add_argument(
        "--clear-only", action="store_true", help="Only clear existing data"
    )

    args = parser.parse_args()

    seeder = TestDataSeeder(args.db)

    if args.clear_only:
        print("🧹 Clearing existing test data only...")
        seeder.connect()
        seeder.clear_existing_data()
        seeder.disconnect()
        print("✅ Data cleared successfully")
    else:
        seeder.seed_all_data()


if __name__ == "__main__":
    main()
