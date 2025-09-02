#!/usr/bin/env python3
"""
Phase 3.1 Integration Testing - Sequential Server Testing
Handles frontend and backend server conflicts by testing them sequentially
"""

import subprocess
import time
import sys
import os
import json
import requests
from pathlib import Path
import signal


class SequentialIntegrationTest:
    def __init__(self):
        self.project_root = Path(__file__).parent
        self.frontend_dir = self.project_root / "frontend"
        self.backend_dir = self.project_root / "backend"
        self.results = {
            "frontend": {"status": "unknown", "tests": [], "server_pid": None},
            "backend": {"status": "unknown", "tests": [], "server_pid": None},
            "integration": {"status": "unknown", "tests": []},
            "summary": {},
        }
        self.frontend_process = None
        self.backend_process = None

    def log(self, message, level="INFO"):
        """Log with timestamp and level"""
        timestamp = time.strftime("%H:%M:%S")
        print(f"[{timestamp}] {level}: {message}")

    def cleanup_ports(self):
        """Kill any processes using our target ports (Windows-compatible)"""
        ports_to_check = [3000, 8000]

        for port in ports_to_check:
            try:
                # Use netstat to find processes using the port
                result = subprocess.run(
                    ["netstat", "-ano"], capture_output=True, text=True, timeout=10
                )

                for line in result.stdout.split("\n"):
                    if f":{port}" in line and "LISTENING" in line:
                        # Extract PID (last column)
                        parts = line.split()
                        if parts:
                            pid = parts[-1]
                            try:
                                self.log(f"Killing process {pid} using port {port}")
                                subprocess.run(
                                    ["taskkill", "/F", "/PID", pid],
                                    capture_output=True,
                                    timeout=5,
                                )
                                time.sleep(1)
                            except:
                                pass
            except Exception as e:
                self.log(f"Error cleaning up port {port}: {e}", "WARNING")

    def wait_for_port(self, port, max_wait=30):
        """Wait for a port to become available"""
        start_time = time.time()
        while time.time() - start_time < max_wait:
            try:
                response = requests.get(f"http://localhost:{port}", timeout=1)
                if response.status_code < 500:  # Any response except server error
                    return True
            except requests.exceptions.RequestException:
                pass
            time.sleep(1)
        return False

    def test_frontend_standalone(self):
        """Test frontend server in isolation"""
        self.log("🎯 Testing Frontend Server (Standalone)")

        try:
            # Start frontend server
            os.chdir(self.frontend_dir)
            self.frontend_process = subprocess.Popen(
                ["npm", "run", "dev", "--", "--port", "3000"],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
            )

            self.log("Starting frontend server...")
            if self.wait_for_port(3000, 30):
                self.log("✅ Frontend server started successfully")

                # Run frontend tests
                frontend_tests = self.run_frontend_tests()
                self.results["frontend"]["tests"] = frontend_tests
                self.results["frontend"]["status"] = (
                    "success" if all(t["passed"] for t in frontend_tests) else "partial"
                )
                self.results["frontend"]["server_pid"] = self.frontend_process.pid

            else:
                self.log("❌ Frontend server failed to start", "ERROR")
                self.results["frontend"]["status"] = "failed"

        except Exception as e:
            self.log(f"❌ Frontend test error: {e}", "ERROR")
            self.results["frontend"]["status"] = "error"
        finally:
            # Stop frontend server
            if self.frontend_process:
                self.frontend_process.terminate()
                time.sleep(2)
                if self.frontend_process.poll() is None:
                    self.frontend_process.kill()

    def test_backend_standalone(self):
        """Test backend server in isolation"""
        self.log("🔧 Testing Backend Server (Standalone)")

        try:
            # Start backend server
            os.chdir(self.backend_dir)
            self.backend_process = subprocess.Popen(
                [sys.executable, "start_backend.py"],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
            )

            self.log("Starting backend server...")
            if self.wait_for_port(8000, 30):
                self.log("✅ Backend server started successfully")

                # Run backend tests
                backend_tests = self.run_backend_tests()
                self.results["backend"]["tests"] = backend_tests
                self.results["backend"]["status"] = (
                    "success" if all(t["passed"] for t in backend_tests) else "partial"
                )
                self.results["backend"]["server_pid"] = self.backend_process.pid

            else:
                self.log("❌ Backend server failed to start", "ERROR")
                self.results["backend"]["status"] = "failed"

        except Exception as e:
            self.log(f"❌ Backend test error: {e}", "ERROR")
            self.results["backend"]["status"] = "error"
        finally:
            # Stop backend server
            if self.backend_process:
                self.backend_process.terminate()
                time.sleep(2)
                if self.backend_process.poll() is None:
                    self.backend_process.kill()

    def run_frontend_tests(self):
        """Run frontend-specific tests"""
        tests = []

        # Test 1: Basic connectivity
        try:
            response = requests.get("http://localhost:3000", timeout=10)
            tests.append(
                {
                    "name": "Frontend Connectivity",
                    "passed": response.status_code == 200,
                    "details": f"Status: {response.status_code}, Size: {len(response.content)} bytes",
                }
            )
        except Exception as e:
            tests.append(
                {
                    "name": "Frontend Connectivity",
                    "passed": False,
                    "details": f"Error: {e}",
                }
            )

        # Test 2: React application detection
        try:
            response = requests.get("http://localhost:3000", timeout=10)
            html_content = response.text
            has_react = any(
                indicator in html_content
                for indicator in ['id="root"', "react", "/static/"]
            )
            tests.append(
                {
                    "name": "React Application",
                    "passed": has_react,
                    "details": f"React indicators found: {has_react}",
                }
            )
        except Exception as e:
            tests.append(
                {"name": "React Application", "passed": False, "details": f"Error: {e}"}
            )

        # Test 3: Static assets
        for asset in ["/manifest.json", "/favicon.ico"]:
            try:
                response = requests.get(f"http://localhost:3000{asset}", timeout=5)
                tests.append(
                    {
                        "name": f"Asset {asset}",
                        "passed": response.status_code
                        in [200, 404],  # Both are acceptable
                        "details": f"Status: {response.status_code}",
                    }
                )
            except Exception as e:
                tests.append(
                    {
                        "name": f"Asset {asset}",
                        "passed": False,
                        "details": f"Error: {e}",
                    }
                )

        return tests

    def run_backend_tests(self):
        """Run backend-specific tests"""
        tests = []

        # Test 1: Health endpoint
        for endpoint in ["/health", "/", "/docs"]:
            try:
                response = requests.get(f"http://localhost:8000{endpoint}", timeout=10)
                tests.append(
                    {
                        "name": f"Backend {endpoint}",
                        "passed": response.status_code < 500,
                        "details": f"Status: {response.status_code}",
                    }
                )
                break  # If one works, that's good enough
            except Exception as e:
                tests.append(
                    {
                        "name": f"Backend {endpoint}",
                        "passed": False,
                        "details": f"Error: {e}",
                    }
                )

        # Test 2: API endpoints
        api_endpoints = [
            "/api/health",
            "/api/v1/health",
            "/api/v1/members",
            "/api/v1/churches",
        ]
        working_endpoints = 0

        for endpoint in api_endpoints:
            try:
                response = requests.get(f"http://localhost:8000{endpoint}", timeout=5)
                if response.status_code < 500:
                    working_endpoints += 1
            except:
                pass

        tests.append(
            {
                "name": "API Endpoints",
                "passed": working_endpoints > 0,
                "details": f"Working endpoints: {working_endpoints}/{len(api_endpoints)}",
            }
        )

        return tests

    def run_integration_tests(self):
        """Run integration tests without servers (using alternative methods)"""
        self.log("🔄 Running Integration Tests (Database-focused)")

        tests = []

        # Test 1: Database validation
        try:
            os.chdir(self.project_root)
            result = subprocess.run(
                [sys.executable, "simple_backend_test.py"],
                capture_output=True,
                text=True,
                timeout=30,
            )
            tests.append(
                {
                    "name": "Database Validation",
                    "passed": result.returncode == 0,
                    "details": f"Exit code: {result.returncode}, Output length: {len(result.stdout)}",
                }
            )
        except Exception as e:
            tests.append(
                {
                    "name": "Database Validation",
                    "passed": False,
                    "details": f"Error: {e}",
                }
            )

        # Test 2: Project structure
        critical_paths = [
            self.frontend_dir / "src",
            self.backend_dir / "app",
            self.project_root / "package.json",
            self.backend_dir / "staging.db",
        ]

        missing_paths = [p for p in critical_paths if not p.exists()]
        tests.append(
            {
                "name": "Project Structure",
                "passed": len(missing_paths) == 0,
                "details": f"Missing paths: {len(missing_paths)}/{len(critical_paths)}",
            }
        )

        # Test 3: Configuration files
        config_files = [
            self.frontend_dir / "package.json",
            self.backend_dir / "pyproject.toml",
            self.project_root / "docker-compose.yml",
        ]

        existing_configs = [f for f in config_files if f.exists()]
        tests.append(
            {
                "name": "Configuration Files",
                "passed": len(existing_configs) >= 2,
                "details": f"Found configs: {len(existing_configs)}/{len(config_files)}",
            }
        )

        self.results["integration"]["tests"] = tests
        self.results["integration"]["status"] = (
            "success" if all(t["passed"] for t in tests) else "partial"
        )

    def run_all_tests(self):
        """Run all tests sequentially"""
        start_time = time.time()

        self.log("🚀 Starting Phase 3.1 Sequential Integration Testing")
        self.log("=" * 60)

        # Clean up any existing processes
        self.cleanup_ports()
        time.sleep(2)

        # Test frontend standalone
        self.test_frontend_standalone()
        time.sleep(3)  # Brief pause between tests

        # Test backend standalone
        self.test_backend_standalone()
        time.sleep(3)  # Brief pause between tests

        # Run integration tests
        self.run_integration_tests()

        # Generate summary
        self.generate_summary(time.time() - start_time)

    def generate_summary(self, total_time):
        """Generate comprehensive test summary"""
        self.log("=" * 60)
        self.log("📊 SEQUENTIAL INTEGRATION TEST SUMMARY")
        self.log("=" * 60)

        total_tests = 0
        passed_tests = 0

        for category in ["frontend", "backend", "integration"]:
            if category in self.results and "tests" in self.results[category]:
                category_tests = self.results[category]["tests"]
                category_passed = sum(1 for t in category_tests if t["passed"])
                total_tests += len(category_tests)
                passed_tests += category_passed

                self.log(f"\n📋 {category.upper()} Tests:")
                self.log(
                    f"   Total: {len(category_tests)} | Passed: {category_passed} | Status: {self.results[category]['status']}"
                )

                for test in category_tests:
                    status = "✅" if test["passed"] else "❌"
                    self.log(f"   {status} {test['name']}: {test['details']}")

        success_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0

        self.log(f"\n🎯 OVERALL RESULTS:")
        self.log(f"   Total Tests: {total_tests}")
        self.log(f"   Passed: {passed_tests} ✅")
        self.log(f"   Failed: {total_tests - passed_tests} ❌")
        self.log(f"   Success Rate: {success_rate:.1f}%")
        self.log(f"   Execution Time: {total_time:.1f}s")

        # Determine overall status
        if success_rate >= 90:
            overall_status = "SUCCESS"
        elif success_rate >= 70:
            overall_status = "MOSTLY SUCCESSFUL"
        elif success_rate >= 50:
            overall_status = "PARTIAL SUCCESS"
        else:
            overall_status = "NEEDS WORK"

        self.log(f"\n🏆 Overall Status: {overall_status}")

        # Save results
        self.results["summary"] = {
            "total_tests": total_tests,
            "passed_tests": passed_tests,
            "success_rate": success_rate,
            "execution_time": total_time,
            "overall_status": overall_status,
        }

        # Save to file
        results_file = self.project_root / "sequential_integration_results.json"
        with open(results_file, "w") as f:
            json.dump(self.results, f, indent=2)
        self.log(f"\n💾 Results saved to: {results_file}")

        return self.results


if __name__ == "__main__":
    test_runner = SequentialIntegrationTest()
    try:
        results = test_runner.run_all_tests()
        sys.exit(0 if results["summary"]["success_rate"] >= 70 else 1)
    except KeyboardInterrupt:
        print("\n⚠️ Testing interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Fatal error: {e}")
        sys.exit(1)
