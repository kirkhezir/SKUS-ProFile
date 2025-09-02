#!/usr/bin/env python3
"""
Simple Backend Health Check and Basic API Testing
Tests the database and core functionality without full FastAPI startup
"""

import sqlite3
import json
import sys
from datetime import datetime
from pathlib import Path


class SimpleBackendTester:
    def __init__(self):
        self.backend_dir = Path(__file__).parent / "backend"
        self.db_path = self.backend_dir / "staging.db"
        self.test_results = []

    def log_test(self, test_name: str, status: str, details: str = ""):
        """Log test results"""
        result = {
            "test": test_name,
            "status": status,
            "details": details,
            "timestamp": datetime.now().isoformat(),
        }
        self.test_results.append(result)

        status_emoji = "✅" if status == "PASS" else "❌" if status == "FAIL" else "⚠️"
        print(f"{status_emoji} {test_name}: {status}")
        if details:
            print(f"   {details}")

    def test_database_connectivity(self):
        """Test database file and basic connectivity"""
        try:
            if not self.db_path.exists():
                self.log_test(
                    "Database File", "FAIL", f"Database file not found: {self.db_path}"
                )
                return False

            conn = sqlite3.connect(str(self.db_path))
            cursor = conn.cursor()

            # Test basic query
            cursor.execute("SELECT COUNT(*) FROM churches")
            church_count = cursor.fetchone()[0]

            cursor.execute("SELECT COUNT(*) FROM users")
            user_count = cursor.fetchone()[0]

            cursor.execute("SELECT COUNT(*) FROM members")
            member_count = cursor.fetchone()[0]

            conn.close()

            self.log_test(
                "Database Connectivity",
                "PASS",
                f"Churches: {church_count}, Users: {user_count}, Members: {member_count}",
            )
            return True

        except Exception as e:
            self.log_test("Database Connectivity", "FAIL", f"Error: {str(e)}")
            return False

    def test_user_authentication_data(self):
        """Test user authentication data"""
        try:
            conn = sqlite3.connect(str(self.db_path))
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()

            # Check admin user
            cursor.execute(
                "SELECT * FROM users WHERE email = ?", ("admin@example.com",)
            )
            admin_user = cursor.fetchone()

            if admin_user:
                self.log_test(
                    "Admin User Exists",
                    "PASS",
                    f"User: {admin_user['first_name']} {admin_user['last_name']} ({admin_user['role']})",
                )
            else:
                self.log_test("Admin User Exists", "FAIL", "Admin user not found")

            # Check pastor user
            cursor.execute(
                "SELECT * FROM users WHERE email = ?", ("pastor@gracecommunity.org",)
            )
            pastor_user = cursor.fetchone()

            if pastor_user:
                self.log_test(
                    "Pastor User Exists",
                    "PASS",
                    f"User: {pastor_user['first_name']} {pastor_user['last_name']} ({pastor_user['role']})",
                )
            else:
                self.log_test("Pastor User Exists", "FAIL", "Pastor user not found")

            conn.close()
            return admin_user is not None and pastor_user is not None

        except Exception as e:
            self.log_test("User Authentication Data", "FAIL", f"Error: {str(e)}")
            return False

    def test_church_data(self):
        """Test church data"""
        try:
            conn = sqlite3.connect(str(self.db_path))
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()

            cursor.execute("SELECT * FROM churches WHERE is_active = 1")
            churches = cursor.fetchall()

            if len(churches) >= 2:
                self.log_test(
                    "Church Data", "PASS", f"Found {len(churches)} active churches"
                )
                for church in churches:
                    print(f"   - {church['name']} ({church['denomination']})")
            else:
                self.log_test(
                    "Church Data",
                    "FAIL",
                    f"Expected 2+ churches, found {len(churches)}",
                )

            conn.close()
            return len(churches) >= 2

        except Exception as e:
            self.log_test("Church Data", "FAIL", f"Error: {str(e)}")
            return False

    def test_member_data(self):
        """Test member data"""
        try:
            conn = sqlite3.connect(str(self.db_path))
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()

            cursor.execute("SELECT COUNT(*) as count FROM members WHERE is_active = 1")
            active_count = cursor.fetchone()["count"]

            cursor.execute(
                """
                SELECT church_id, COUNT(*) as member_count 
                FROM members 
                WHERE is_active = 1 
                GROUP BY church_id
            """
            )
            church_members = cursor.fetchall()

            if active_count >= 20:
                self.log_test(
                    "Member Data",
                    "PASS",
                    f"Found {active_count} active members across {len(church_members)} churches",
                )
                for cm in church_members:
                    print(
                        f"   - Church ID {cm['church_id']}: {cm['member_count']} members"
                    )
            else:
                self.log_test(
                    "Member Data", "FAIL", f"Expected 20+ members, found {active_count}"
                )

            conn.close()
            return active_count >= 20

        except Exception as e:
            self.log_test("Member Data", "FAIL", f"Error: {str(e)}")
            return False

    def test_database_schema(self):
        """Test database schema completeness"""
        try:
            conn = sqlite3.connect(str(self.db_path))
            cursor = conn.cursor()

            # Check required tables exist
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
            tables = [row[0] for row in cursor.fetchall()]

            required_tables = ["churches", "users", "members", "events"]
            missing_tables = [t for t in required_tables if t not in tables]

            if not missing_tables:
                self.log_test(
                    "Database Schema",
                    "PASS",
                    f"All required tables exist: {', '.join(required_tables)}",
                )
            else:
                self.log_test(
                    "Database Schema",
                    "FAIL",
                    f"Missing tables: {', '.join(missing_tables)}",
                )

            conn.close()
            return len(missing_tables) == 0

        except Exception as e:
            self.log_test("Database Schema", "FAIL", f"Error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend tests"""
        print("🧪 Starting Phase 3.1 Backend Database Integration Tests")
        print("=" * 70)

        # Run tests
        tests_passed = 0
        total_tests = 5

        if self.test_database_connectivity():
            tests_passed += 1
        if self.test_database_schema():
            tests_passed += 1
        if self.test_user_authentication_data():
            tests_passed += 1
        if self.test_church_data():
            tests_passed += 1
        if self.test_member_data():
            tests_passed += 1

        # Summary
        print("\n" + "=" * 70)
        print("📊 Backend Database Test Results Summary")
        print("=" * 70)

        print(f"✅ Passed: {tests_passed}")
        print(f"❌ Failed: {total_tests - tests_passed}")
        print(f"📈 Success Rate: {tests_passed/total_tests*100:.1f}%")

        # Save results
        with open("backend_database_test_results.json", "w") as f:
            json.dump(self.test_results, f, indent=2)

        print(f"\n💾 Detailed results saved to: backend_database_test_results.json")

        return tests_passed == total_tests


def main():
    """Main test runner"""
    print("Phase 3.1 - Backend Database Integration Testing")
    print("Testing database connectivity and data integrity...")

    tester = SimpleBackendTester()
    success = tester.run_all_tests()

    if success:
        print("\n🎉 All backend database tests passed!")
        return 0
    else:
        print("\n⚠️ Some backend database tests failed.")
        return 1


if __name__ == "__main__":
    exit(main())
