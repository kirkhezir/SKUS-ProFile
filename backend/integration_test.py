#!/usr/bin/env python3
"""
Phase 3.1 Integration Testing - Backend Validation Script
Comprehensive testing of backend API endpoints and database integration
"""

import asyncio
import httpx
import json
import sys
import os
from typing import Dict, Any, List
from datetime import datetime


class IntegrationTester:
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api/v1"
        self.client = httpx.AsyncClient(timeout=30.0)
        self.auth_token = None
        self.test_results = []

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.client.aclose()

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

    async def test_health_check(self):
        """Test basic health endpoint"""
        try:
            response = await self.client.get(f"{self.base_url}/health")
            if response.status_code == 200:
                self.log_test("Health Check", "PASS", f"Response: {response.json()}")
            else:
                self.log_test("Health Check", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Health Check", "FAIL", f"Error: {str(e)}")

    async def test_docs_endpoint(self):
        """Test API documentation availability"""
        try:
            response = await self.client.get(f"{self.base_url}/docs")
            if response.status_code == 200:
                self.log_test("API Documentation", "PASS", "Swagger docs accessible")
            else:
                self.log_test(
                    "API Documentation", "FAIL", f"Status: {response.status_code}"
                )
        except Exception as e:
            self.log_test("API Documentation", "FAIL", f"Error: {str(e)}")

    async def test_authentication_flow(self):
        """Test complete authentication workflow"""
        # Test login with test credentials
        login_data = {"username": "admin@example.com", "password": "password123"}

        try:
            # Login
            response = await self.client.post(
                f"{self.api_url}/auth/login",
                data=login_data,
                headers={"Content-Type": "application/x-www-form-urlencoded"},
            )

            if response.status_code == 200:
                token_data = response.json()
                self.auth_token = token_data.get("access_token")
                self.log_test("Authentication Login", "PASS", "Token received")

                # Test protected endpoint
                headers = {"Authorization": f"Bearer {self.auth_token}"}
                me_response = await self.client.get(
                    f"{self.api_url}/auth/me", headers=headers
                )

                if me_response.status_code == 200:
                    user_data = me_response.json()
                    self.log_test(
                        "Protected Endpoint Access",
                        "PASS",
                        f"User: {user_data.get('email')}",
                    )
                else:
                    self.log_test(
                        "Protected Endpoint Access",
                        "FAIL",
                        f"Status: {me_response.status_code}",
                    )

            else:
                self.log_test(
                    "Authentication Login",
                    "FAIL",
                    f"Status: {response.status_code}, Response: {response.text}",
                )

        except Exception as e:
            self.log_test("Authentication Flow", "FAIL", f"Error: {str(e)}")

    async def test_member_crud_operations(self):
        """Test member CRUD operations"""
        if not self.auth_token:
            self.log_test("Member CRUD", "SKIP", "No auth token available")
            return

        headers = {"Authorization": f"Bearer {self.auth_token}"}

        try:
            # Test GET members
            response = await self.client.get(f"{self.api_url}/members", headers=headers)
            if response.status_code == 200:
                members = response.json()
                self.log_test(
                    "Get Members", "PASS", f"Retrieved {len(members)} members"
                )
            else:
                self.log_test("Get Members", "FAIL", f"Status: {response.status_code}")

            # Test POST new member (if applicable)
            new_member = {
                "first_name": "Test",
                "last_name": "User",
                "email": "test.integration@example.com",
                "phone": "555-0123",
                "status": "active",
            }

            create_response = await self.client.post(
                f"{self.api_url}/members", json=new_member, headers=headers
            )

            if create_response.status_code in [200, 201]:
                created_member = create_response.json()
                member_id = created_member.get("id")
                self.log_test(
                    "Create Member", "PASS", f"Created member ID: {member_id}"
                )

                # Test GET specific member
                if member_id:
                    get_response = await self.client.get(
                        f"{self.api_url}/members/{member_id}", headers=headers
                    )
                    if get_response.status_code == 200:
                        self.log_test("Get Specific Member", "PASS", "Member retrieved")
                    else:
                        self.log_test(
                            "Get Specific Member",
                            "FAIL",
                            f"Status: {get_response.status_code}",
                        )

            else:
                self.log_test(
                    "Create Member", "FAIL", f"Status: {create_response.status_code}"
                )

        except Exception as e:
            self.log_test("Member CRUD Operations", "FAIL", f"Error: {str(e)}")

    async def test_church_operations(self):
        """Test church-related operations"""
        if not self.auth_token:
            self.log_test("Church Operations", "SKIP", "No auth token available")
            return

        headers = {"Authorization": f"Bearer {self.auth_token}"}

        try:
            # Test GET churches
            response = await self.client.get(
                f"{self.api_url}/churches", headers=headers
            )
            if response.status_code == 200:
                churches = response.json()
                self.log_test(
                    "Get Churches", "PASS", f"Retrieved {len(churches)} churches"
                )
            else:
                self.log_test("Get Churches", "FAIL", f"Status: {response.status_code}")

        except Exception as e:
            self.log_test("Church Operations", "FAIL", f"Error: {str(e)}")

    async def test_analytics_endpoints(self):
        """Test analytics and dashboard data endpoints"""
        if not self.auth_token:
            self.log_test("Analytics Endpoints", "SKIP", "No auth token available")
            return

        headers = {"Authorization": f"Bearer {self.auth_token}"}

        try:
            # Test dashboard stats
            response = await self.client.get(
                f"{self.api_url}/analytics/dashboard", headers=headers
            )
            if response.status_code == 200:
                stats = response.json()
                self.log_test(
                    "Dashboard Analytics",
                    "PASS",
                    f"Stats retrieved: {list(stats.keys())}",
                )
            else:
                self.log_test(
                    "Dashboard Analytics", "FAIL", f"Status: {response.status_code}"
                )

        except Exception as e:
            self.log_test("Analytics Endpoints", "FAIL", f"Error: {str(e)}")

    async def test_error_handling(self):
        """Test error handling for invalid requests"""
        try:
            # Test 404 endpoint
            response = await self.client.get(f"{self.api_url}/nonexistent")
            if response.status_code == 404:
                self.log_test("404 Error Handling", "PASS", "Proper 404 response")
            else:
                self.log_test(
                    "404 Error Handling", "FAIL", f"Status: {response.status_code}"
                )

            # Test unauthorized access
            response = await self.client.get(f"{self.api_url}/members")
            if response.status_code == 401:
                self.log_test("Unauthorized Access", "PASS", "Proper 401 response")
            else:
                self.log_test(
                    "Unauthorized Access", "FAIL", f"Status: {response.status_code}"
                )

        except Exception as e:
            self.log_test("Error Handling", "FAIL", f"Error: {str(e)}")

    async def run_all_tests(self):
        """Run all integration tests"""
        print("🚀 Starting Phase 3.1 Backend Integration Tests")
        print("=" * 60)

        await self.test_health_check()
        await self.test_docs_endpoint()
        await self.test_authentication_flow()
        await self.test_member_crud_operations()
        await self.test_church_operations()
        await self.test_analytics_endpoints()
        await self.test_error_handling()

        # Summary
        print("\n" + "=" * 60)
        print("📊 Test Results Summary")
        print("=" * 60)

        passed = len([r for r in self.test_results if r["status"] == "PASS"])
        failed = len([r for r in self.test_results if r["status"] == "FAIL"])
        skipped = len([r for r in self.test_results if r["status"] == "SKIP"])

        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"⚠️ Skipped: {skipped}")
        print(
            f"📈 Success Rate: {passed/(passed+failed)*100:.1f}%"
            if (passed + failed) > 0
            else "N/A"
        )

        # Save detailed results
        with open("integration_test_results.json", "w") as f:
            json.dump(self.test_results, f, indent=2)

        print(f"\n📄 Detailed results saved to: integration_test_results.json")

        return failed == 0


async def main():
    """Main test runner"""
    print("Phase 3.1 - Backend Integration Testing")
    print("Ensure backend server is running on http://localhost:8000")

    # Check if server is accessible
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get("http://localhost:8000/health", timeout=5.0)
            if response.status_code != 200:
                print(
                    "❌ Backend server not accessible. Please start the backend first."
                )
                sys.exit(1)
    except Exception as e:
        print(f"❌ Cannot connect to backend server: {e}")
        print(
            "Please ensure the backend is running with: cd backend && python -m uvicorn app.main:app --reload"
        )
        sys.exit(1)

    # Run tests
    async with IntegrationTester() as tester:
        success = await tester.run_all_tests()

    if success:
        print("\n🎉 All integration tests passed! Backend is ready for Phase 3.1")
        sys.exit(0)
    else:
        print("\n⚠️ Some tests failed. Please review and fix issues before proceeding.")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
