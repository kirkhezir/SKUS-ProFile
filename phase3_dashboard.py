#!/usr/bin/env python3
"""
Phase 3.1 Integration Testing Dashboard
Real-time monitoring and status of the integration testing environment
"""

import asyncio
import httpx
import json
import time
import sys
import os
from datetime import datetime
from typing import Dict, Any, List, Optional
import sqlite3


class IntegrationDashboard:
    def __init__(self):
        self.backend_url = "http://localhost:8000"
        self.frontend_url = "http://localhost:3000"
        self.api_url = f"{self.backend_url}/api/v1"
        self.db_path = "staging.db"
        self.status_history = []

    async def check_backend_health(self) -> Dict[str, Any]:
        """Check backend health and performance"""
        try:
            start_time = time.time()
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(f"{self.backend_url}/health")
                response_time = (time.time() - start_time) * 1000

                if response.status_code == 200:
                    health_data = response.json()
                    return {
                        "status": "healthy",
                        "response_time_ms": round(response_time, 2),
                        "data": health_data,
                    }
                else:
                    return {
                        "status": "unhealthy",
                        "response_time_ms": round(response_time, 2),
                        "error": f"HTTP {response.status_code}",
                    }
        except Exception as e:
            return {"status": "error", "response_time_ms": None, "error": str(e)}

    async def check_frontend_health(self) -> Dict[str, Any]:
        """Check frontend accessibility"""
        try:
            start_time = time.time()
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(self.frontend_url)
                response_time = (time.time() - start_time) * 1000

                if response.status_code == 200:
                    return {
                        "status": "healthy",
                        "response_time_ms": round(response_time, 2),
                        "content_length": len(response.content),
                    }
                else:
                    return {
                        "status": "unhealthy",
                        "response_time_ms": round(response_time, 2),
                        "error": f"HTTP {response.status_code}",
                    }
        except Exception as e:
            return {"status": "error", "response_time_ms": None, "error": str(e)}

    async def check_api_endpoints(self) -> Dict[str, Any]:
        """Check critical API endpoints"""
        endpoints = [
            "/health",
            "/docs",
            "/openapi.json",
            "/api/v1/auth/login",
            "/api/v1/members",
            "/api/v1/churches",
        ]

        results = {}

        async with httpx.AsyncClient(timeout=5.0) as client:
            for endpoint in endpoints:
                try:
                    start_time = time.time()
                    url = f"{self.backend_url}{endpoint}"

                    if endpoint == "/api/v1/auth/login":
                        # Test login endpoint with test data
                        response = await client.post(
                            url,
                            data={
                                "username": "admin@example.com",
                                "password": "password123",
                            },
                            headers={
                                "Content-Type": "application/x-www-form-urlencoded"
                            },
                        )
                    else:
                        response = await client.get(url)

                    response_time = (time.time() - start_time) * 1000

                    results[endpoint] = {
                        "status": "success" if response.status_code < 400 else "error",
                        "status_code": response.status_code,
                        "response_time_ms": round(response_time, 2),
                    }

                except Exception as e:
                    results[endpoint] = {
                        "status": "error",
                        "error": str(e),
                        "response_time_ms": None,
                    }

        return results

    def check_database_health(self) -> Dict[str, Any]:
        """Check database connectivity and data"""
        try:
            if not os.path.exists(self.db_path):
                return {"status": "error", "error": "Database file not found"}

            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()

            # Check tables exist
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
            tables = [row[0] for row in cursor.fetchall()]

            # Count records in key tables
            counts = {}
            key_tables = ["users", "members", "churches", "events"]

            for table in key_tables:
                if table in tables:
                    cursor.execute(f"SELECT COUNT(*) FROM {table}")
                    counts[table] = cursor.fetchone()[0]
                else:
                    counts[table] = "Table not found"

            conn.close()

            return {
                "status": "healthy",
                "tables_found": len(tables),
                "record_counts": counts,
                "db_size_mb": round(os.path.getsize(self.db_path) / (1024 * 1024), 2),
            }

        except Exception as e:
            return {"status": "error", "error": str(e)}

    def check_test_results(self) -> Dict[str, Any]:
        """Check latest test results"""
        results = {"backend": None, "frontend": None}

        # Check backend test results
        if os.path.exists("integration_test_results.json"):
            try:
                with open("integration_test_results.json", "r") as f:
                    backend_results = json.load(f)

                passed = len([r for r in backend_results if r["status"] == "PASS"])
                failed = len([r for r in backend_results if r["status"] == "FAIL"])

                results["backend"] = {
                    "total_tests": len(backend_results),
                    "passed": passed,
                    "failed": failed,
                    "success_rate": (
                        round(passed / (passed + failed) * 100, 1)
                        if (passed + failed) > 0
                        else 0
                    ),
                    "last_run": (
                        backend_results[0]["timestamp"] if backend_results else None
                    ),
                }
            except Exception as e:
                results["backend"] = {"error": str(e)}

        # Check frontend test results
        frontend_results_path = os.path.join(
            "frontend", "frontend_integration_results.json"
        )
        if os.path.exists(frontend_results_path):
            try:
                with open(frontend_results_path, "r") as f:
                    frontend_results = json.load(f)

                passed = len([r for r in frontend_results if r["status"] == "PASS"])
                failed = len([r for r in frontend_results if r["status"] == "FAIL"])

                results["frontend"] = {
                    "total_tests": len(frontend_results),
                    "passed": passed,
                    "failed": failed,
                    "success_rate": (
                        round(passed / (passed + failed) * 100, 1)
                        if (passed + failed) > 0
                        else 0
                    ),
                    "last_run": (
                        frontend_results[0]["timestamp"] if frontend_results else None
                    ),
                }
            except Exception as e:
                results["frontend"] = {"error": str(e)}

        return results

    async def run_full_health_check(self) -> Dict[str, Any]:
        """Run comprehensive health check"""
        print("🔍 Running comprehensive health check...")

        # Run all checks
        backend_health = await self.check_backend_health()
        frontend_health = await self.check_frontend_health()
        api_endpoints = await self.check_api_endpoints()
        database_health = self.check_database_health()
        test_results = self.check_test_results()

        return {
            "timestamp": datetime.now().isoformat(),
            "backend": backend_health,
            "frontend": frontend_health,
            "api_endpoints": api_endpoints,
            "database": database_health,
            "test_results": test_results,
        }

    def print_status_report(self, status: Dict[str, Any]):
        """Print formatted status report"""
        timestamp = datetime.fromisoformat(status["timestamp"])

        print("\n" + "=" * 80)
        print(f"🎯 Phase 3.1 Integration Status Dashboard")
        print(f"📅 {timestamp.strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 80)

        # Backend Status
        backend = status["backend"]
        backend_emoji = "🟢" if backend["status"] == "healthy" else "🔴"
        print(f"\n🚀 Backend Server {backend_emoji}")
        print(f"   Status: {backend['status'].upper()}")
        if backend.get("response_time_ms"):
            print(f"   Response Time: {backend['response_time_ms']}ms")
        if backend.get("error"):
            print(f"   Error: {backend['error']}")

        # Frontend Status
        frontend = status["frontend"]
        frontend_emoji = "🟢" if frontend["status"] == "healthy" else "🔴"
        print(f"\n🌐 Frontend Server {frontend_emoji}")
        print(f"   Status: {frontend['status'].upper()}")
        if frontend.get("response_time_ms"):
            print(f"   Response Time: {frontend['response_time_ms']}ms")
        if frontend.get("error"):
            print(f"   Error: {frontend['error']}")

        # API Endpoints
        api = status["api_endpoints"]
        successful_endpoints = len(
            [e for e in api.values() if e.get("status") == "success"]
        )
        total_endpoints = len(api)
        api_emoji = (
            "🟢"
            if successful_endpoints == total_endpoints
            else "🟡" if successful_endpoints > 0 else "🔴"
        )

        print(f"\n🔌 API Endpoints {api_emoji}")
        print(
            f"   Success Rate: {successful_endpoints}/{total_endpoints} ({successful_endpoints/total_endpoints*100:.1f}%)"
        )

        for endpoint, result in api.items():
            status_emoji = "✅" if result.get("status") == "success" else "❌"
            print(f"   {status_emoji} {endpoint} ({result.get('status_code', 'N/A')})")

        # Database Status
        db = status["database"]
        db_emoji = "🟢" if db["status"] == "healthy" else "🔴"
        print(f"\n🗄️ Database {db_emoji}")
        print(f"   Status: {db['status'].upper()}")
        if db.get("db_size_mb"):
            print(f"   Size: {db['db_size_mb']}MB")
        if db.get("record_counts"):
            print("   Record Counts:")
            for table, count in db["record_counts"].items():
                print(f"     {table}: {count}")

        # Test Results
        tests = status["test_results"]
        print(f"\n🧪 Test Results")

        for test_type, results in tests.items():
            if results and not results.get("error"):
                success_rate = results.get("success_rate", 0)
                test_emoji = (
                    "🟢" if success_rate >= 90 else "🟡" if success_rate >= 70 else "🔴"
                )
                print(
                    f"   {test_emoji} {test_type.title()}: {results['passed']}/{results['total_tests']} ({success_rate}%)"
                )
            elif results and results.get("error"):
                print(f"   ❌ {test_type.title()}: Error - {results['error']}")
            else:
                print(f"   ⚪ {test_type.title()}: No results found")

        # Overall Health Score
        health_score = 0
        max_score = 4

        if backend["status"] == "healthy":
            health_score += 1
        if frontend["status"] == "healthy":
            health_score += 1
        if successful_endpoints == total_endpoints:
            health_score += 1
        if db["status"] == "healthy":
            health_score += 1

        health_percentage = (health_score / max_score) * 100
        health_emoji = (
            "🟢"
            if health_percentage >= 75
            else "🟡" if health_percentage >= 50 else "🔴"
        )

        print(
            f"\n📊 Overall Health Score: {health_emoji} {health_score}/{max_score} ({health_percentage:.1f}%)"
        )

        if health_percentage == 100:
            print("🎉 All systems operational! Ready for integration testing.")
        elif health_percentage >= 75:
            print(
                "⚠️ Minor issues detected. Integration testing may proceed with caution."
            )
        else:
            print(
                "❌ Critical issues detected. Please resolve before integration testing."
            )

    async def monitor_continuous(self, interval: int = 30):
        """Continuously monitor and display status"""
        print(f"🔄 Starting continuous monitoring (every {interval} seconds)")
        print("Press Ctrl+C to stop monitoring")

        try:
            while True:
                status = await self.run_full_health_check()
                self.status_history.append(status)

                # Keep only last 10 status reports
                if len(self.status_history) > 10:
                    self.status_history.pop(0)

                # Clear screen and show status
                os.system("cls" if os.name == "nt" else "clear")
                self.print_status_report(status)

                print(f"\n🔄 Next check in {interval} seconds... (Ctrl+C to stop)")
                await asyncio.sleep(interval)

        except KeyboardInterrupt:
            print("\n👋 Monitoring stopped by user")
        except Exception as e:
            print(f"\n❌ Monitoring error: {e}")


async def main():
    """Main function"""
    import argparse

    parser = argparse.ArgumentParser(
        description="Phase 3.1 Integration Testing Dashboard"
    )
    parser.add_argument(
        "--mode",
        choices=["once", "monitor"],
        default="once",
        help="Run once or continuously monitor",
    )
    parser.add_argument(
        "--interval",
        type=int,
        default=30,
        help="Monitoring interval in seconds (default: 30)",
    )

    args = parser.parse_args()

    dashboard = IntegrationDashboard()

    if args.mode == "once":
        status = await dashboard.run_full_health_check()
        dashboard.print_status_report(status)

        # Save status to file
        with open("integration_status.json", "w") as f:
            json.dump(status, f, indent=2)
        print(f"\n💾 Status saved to: integration_status.json")

    elif args.mode == "monitor":
        await dashboard.monitor_continuous(args.interval)


if __name__ == "__main__":
    asyncio.run(main())
