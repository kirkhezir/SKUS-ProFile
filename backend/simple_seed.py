#!/usr/bin/env python3
"""
Simple Phase 3.1 Test Data Seeding Script
Creates comprehensive test data for integration testing
"""

import sqlite3
import bcrypt
import json
from datetime import datetime, timedelta
import random


class SimpleTestDataSeeder:
    def __init__(self, db_path: str = "staging.db"):
        self.db_path = db_path
        self.connection = None

    def get_password_hash(self, password: str) -> str:
        """Simple password hashing"""
        return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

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
            return None

    def create_tables(self):
        """Create tables if they don't exist"""
        print("📋 Creating tables...")

        tables = [
            """
            CREATE TABLE IF NOT EXISTS churches (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                address TEXT,
                phone TEXT,
                email TEXT,
                website TEXT,
                pastor_name TEXT,
                denomination TEXT,
                established_date TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """,
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                username TEXT UNIQUE NOT NULL,
                hashed_password TEXT NOT NULL,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                role TEXT DEFAULT 'member',
                church_id INTEGER,
                is_active BOOLEAN DEFAULT TRUE,
                is_verified BOOLEAN DEFAULT FALSE,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (church_id) REFERENCES churches (id)
            )
            """,
            """
            CREATE TABLE IF NOT EXISTS members (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                email TEXT,
                phone TEXT,
                address TEXT,
                city TEXT,
                state TEXT,
                zip_code TEXT,
                date_of_birth TEXT,
                join_date TEXT,
                status TEXT DEFAULT 'active',
                member_type TEXT DEFAULT 'regular',
                church_id INTEGER,
                is_active BOOLEAN DEFAULT TRUE,
                emergency_contact_name TEXT,
                emergency_contact_phone TEXT,
                notes TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (church_id) REFERENCES churches (id)
            )
            """,
            """
            CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                event_type TEXT,
                start_datetime TEXT,
                end_datetime TEXT,
                location TEXT,
                church_id INTEGER,
                max_attendees INTEGER,
                is_active BOOLEAN DEFAULT TRUE,
                requires_registration BOOLEAN DEFAULT FALSE,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (church_id) REFERENCES churches (id)
            )
            """,
        ]

        for table_sql in tables:
            self.execute_sql(table_sql)

    def clear_existing_data(self):
        """Clear existing test data"""
        print("🧹 Clearing existing test data...")

        tables = ["events", "members", "users", "churches"]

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
            if church_id:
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
                "church_id": church_ids[0] if church_ids else 1,
                "is_active": True,
                "is_verified": True,
            },
            {
                "email": "pastor@gracecommunity.org",
                "username": "pastor_john",
                "first_name": "John",
                "last_name": "Smith",
                "role": "pastor",
                "church_id": church_ids[0] if church_ids else 1,
                "is_active": True,
                "is_verified": True,
            },
        ]

        # Default password for all test users
        password_hash = self.get_password_hash("password123")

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
            if user_id:
                user_ids.append(user_id)
                print(
                    f"   Created: {user['email']} (Role: {user['role']}, ID: {user_id})"
                )

        return user_ids

    def create_test_members(self, church_ids):
        """Create test members"""
        print("👨‍👩‍👧‍👦 Creating test members...")

        # Generate 20 test members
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
        ]

        member_ids = []
        for i in range(20):
            first_name = random.choice(first_names)
            last_name = random.choice(last_names)
            church_id = random.choice(church_ids) if church_ids else 1

            member_id = self.execute_sql(
                """
                INSERT INTO members (
                    first_name, last_name, email, phone, address, city, state, zip_code,
                    date_of_birth, join_date, status, member_type, church_id, is_active,
                    emergency_contact_name, emergency_contact_phone, notes, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
                (
                    first_name,
                    last_name,
                    f"{first_name.lower()}.{last_name.lower()}@email.com",
                    f"555-{random.randint(1000, 9999)}",
                    f"{random.randint(100, 9999)} Main St",
                    "Cityville",
                    "ST",
                    f"{random.randint(10000, 99999)}",
                    (
                        datetime.now()
                        - timedelta(days=random.randint(18 * 365, 80 * 365))
                    )
                    .date()
                    .isoformat(),
                    (datetime.now() - timedelta(days=random.randint(30, 1095)))
                    .date()
                    .isoformat(),
                    "active",
                    "regular",
                    church_id,
                    True,
                    f"Emergency Contact {i+1}",
                    f"555-{random.randint(1000, 9999)}",
                    f"Test member {i+1}",
                    datetime.now().isoformat(),
                    datetime.now().isoformat(),
                ),
            )
            if member_id:
                member_ids.append(member_id)

        print(f"   Created {len(member_ids)} test members")
        return member_ids

    def seed_all_data(self):
        """Seed all test data"""
        print("🌱 Starting simple test data seeding for Phase 3.1")
        print("=" * 60)

        try:
            self.connect()
            self.create_tables()
            self.clear_existing_data()

            # Create test data
            church_ids = self.create_test_churches()
            user_ids = self.create_test_users(church_ids)
            member_ids = self.create_test_members(church_ids)

            # Generate summary
            print(f"\n📊 Summary:")
            print(f"   Churches: {len(church_ids)}")
            print(f"   Users: {len(user_ids)}")
            print(f"   Members: {len(member_ids)}")

            # Save test credentials
            test_info = {
                "admin_credentials": {
                    "email": "admin@example.com",
                    "password": "password123",
                },
                "pastor_credentials": {
                    "email": "pastor@gracecommunity.org",
                    "password": "password123",
                },
                "database_path": self.db_path,
                "created_at": datetime.now().isoformat(),
            }

            with open("test_credentials.json", "w") as f:
                json.dump(test_info, f, indent=2)

            print(f"\n✅ Test data seeding completed successfully!")
            print(f"📄 Credentials saved to: test_credentials.json")

        except Exception as e:
            print(f"\n❌ Error during seeding: {e}")
            raise
        finally:
            self.disconnect()


def main():
    """Main function"""
    seeder = SimpleTestDataSeeder()
    seeder.seed_all_data()


if __name__ == "__main__":
    main()
