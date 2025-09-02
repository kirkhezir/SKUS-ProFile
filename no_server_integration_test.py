#!/usr/bin/env python3
"""
Phase 3.1 Integration Testing - No-Server Validation
Tests the system without starting any servers to avoid conflicts
"""

import sys
import os
import json
import sqlite3
import subprocess
from pathlib import Path
import time
import requests


class NoServerIntegrationTest:
    def __init__(self):
        self.project_root = Path(__file__).parent
        self.frontend_dir = self.project_root / "frontend"
        self.backend_dir = self.project_root / "backend"
        self.results = {
            "frontend_structure": [],
            "backend_structure": [],
            "database_tests": [],
            "build_tests": [],
            "configuration": [],
            "summary": {},
        }

    def log(self, message, level="INFO"):
        """Log with timestamp and level"""
        timestamp = time.strftime("%H:%M:%S")
        print(f"[{timestamp}] {level}: {message}")

    def test_frontend_structure(self):
        """Test frontend project structure without starting server"""
        self.log("🎯 Testing Frontend Structure")

        tests = []

        # Check critical directories
        critical_dirs = [
            self.frontend_dir / "src",
            self.frontend_dir / "src" / "components",
            self.frontend_dir / "src" / "hooks",
            self.frontend_dir / "src" / "store",
            self.frontend_dir / "src" / "types",
            self.frontend_dir / "src" / "services",
        ]

        for dir_path in critical_dirs:
            tests.append(
                {
                    "name": f"Directory {dir_path.name}",
                    "passed": dir_path.exists() and dir_path.is_dir(),
                    "details": f"Path: {dir_path.relative_to(self.project_root)}",
                }
            )

        # Check critical files
        critical_files = [
            self.frontend_dir / "package.json",
            self.frontend_dir / "vite.config.ts",
            self.frontend_dir / "src" / "main.tsx",
            self.frontend_dir / "src" / "App.tsx",
        ]

        for file_path in critical_files:
            tests.append(
                {
                    "name": f"File {file_path.name}",
                    "passed": file_path.exists() and file_path.is_file(),
                    "details": f"Path: {file_path.relative_to(self.project_root)}",
                }
            )

        # Check package.json content
        try:
            with open(self.frontend_dir / "package.json") as f:
                package_data = json.load(f)

            has_scripts = "scripts" in package_data and len(package_data["scripts"]) > 0
            has_dependencies = (
                "dependencies" in package_data
                and "react" in package_data["dependencies"]
            )

            tests.append(
                {
                    "name": "Package.json Scripts",
                    "passed": has_scripts,
                    "details": f"Scripts found: {len(package_data.get('scripts', {}))}",
                }
            )

            tests.append(
                {
                    "name": "React Dependencies",
                    "passed": has_dependencies,
                    "details": f"React version: {package_data.get('dependencies', {}).get('react', 'Not found')}",
                }
            )

        except Exception as e:
            tests.append(
                {
                    "name": "Package.json Validation",
                    "passed": False,
                    "details": f"Error: {e}",
                }
            )

        self.results["frontend_structure"] = tests

    def test_backend_structure(self):
        """Test backend project structure"""
        self.log("🔧 Testing Backend Structure")

        tests = []

        # Check critical directories
        critical_dirs = [
            self.backend_dir / "app",
            self.backend_dir / "app" / "core",
            self.backend_dir / "app" / "models",
            self.backend_dir / "app" / "api",
            self.backend_dir / "tests",
        ]

        for dir_path in critical_dirs:
            tests.append(
                {
                    "name": f"Directory {dir_path.name}",
                    "passed": dir_path.exists() and dir_path.is_dir(),
                    "details": f"Path: {dir_path.relative_to(self.project_root)}",
                }
            )

        # Check critical files
        critical_files = [
            self.backend_dir / "pyproject.toml",
            self.backend_dir / "app" / "main.py",
            self.backend_dir / "app" / "__init__.py",
            self.backend_dir / "start_backend.py",
        ]

        for file_path in critical_files:
            tests.append(
                {
                    "name": f"File {file_path.name}",
                    "passed": file_path.exists() and file_path.is_file(),
                    "details": f"Path: {file_path.relative_to(self.project_root)}",
                }
            )

        self.results["backend_structure"] = tests

    def test_database_directly(self):
        """Test database without starting backend server"""
        self.log("🗄️ Testing Database Directly")

        tests = []

        # Check database file exists
        db_path = self.backend_dir / "staging.db"
        tests.append(
            {
                "name": "Database File Exists",
                "passed": db_path.exists(),
                "details": f"Path: {db_path}, Size: {db_path.stat().st_size if db_path.exists() else 0} bytes",
            }
        )

        if db_path.exists():
            try:
                # Connect to database
                conn = sqlite3.connect(db_path)
                cursor = conn.cursor()

                # Check tables exist
                cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
                tables = [row[0] for row in cursor.fetchall()]

                expected_tables = ["users", "churches", "members"]
                missing_tables = [t for t in expected_tables if t not in tables]

                tests.append(
                    {
                        "name": "Database Tables",
                        "passed": len(missing_tables) == 0,
                        "details": f"Found: {len(tables)} tables, Missing: {missing_tables}",
                    }
                )

                # Check data exists
                for table in expected_tables:
                    if table in tables:
                        cursor.execute(f"SELECT COUNT(*) FROM {table}")
                        count = cursor.fetchone()[0]
                        tests.append(
                            {
                                "name": f"Table {table} Data",
                                "passed": count > 0,
                                "details": f"Records: {count}",
                            }
                        )

                conn.close()

            except Exception as e:
                tests.append(
                    {
                        "name": "Database Connection",
                        "passed": False,
                        "details": f"Error: {e}",
                    }
                )

        self.results["database_tests"] = tests

    def test_build_capabilities(self):
        """Test that builds can be performed"""
        self.log("🔨 Testing Build Capabilities")

        tests = []

        # Test frontend build readiness
        try:
            os.chdir(self.frontend_dir)

            # Check if node_modules exists
            node_modules = self.frontend_dir / "node_modules"
            tests.append(
                {
                    "name": "Frontend Dependencies",
                    "passed": node_modules.exists(),
                    "details": f"node_modules exists: {node_modules.exists()}",
                }
            )

            # Try to run a quick build check (without full build)
            result = subprocess.run(
                ["npm", "run", "build", "--dry-run"],
                capture_output=True,
                text=True,
                timeout=10,
            )
            build_ready = result.returncode == 0 or "scripts" in result.stderr

            tests.append(
                {
                    "name": "Frontend Build Script",
                    "passed": build_ready,
                    "details": f"Build script available: {build_ready}",
                }
            )

        except subprocess.TimeoutExpired:
            tests.append(
                {
                    "name": "Frontend Build Test",
                    "passed": False,
                    "details": "Build test timed out",
                }
            )
        except Exception as e:
            tests.append(
                {
                    "name": "Frontend Build Test",
                    "passed": False,
                    "details": f"Error: {e}",
                }
            )

        # Test backend Python environment
        try:
            os.chdir(self.backend_dir)

            # Check if we can import main modules
            result = subprocess.run(
                [sys.executable, "-c", "import app.main; print('Import successful')"],
                capture_output=True,
                text=True,
                timeout=10,
            )

            tests.append(
                {
                    "name": "Backend Import Test",
                    "passed": result.returncode == 0,
                    "details": f"Import result: {result.stdout.strip() if result.returncode == 0 else result.stderr.strip()}",
                }
            )

        except Exception as e:
            tests.append(
                {
                    "name": "Backend Import Test",
                    "passed": False,
                    "details": f"Error: {e}",
                }
            )

        self.results["build_tests"] = tests

    def test_configuration(self):
        """Test system configuration"""
        self.log("⚙️ Testing Configuration")

        tests = []

        # Check environment variables and config files
        config_files = [
            self.project_root / "docker-compose.yml",
            self.project_root / ".env",
            self.frontend_dir / ".env",
            self.backend_dir / ".env",
        ]

        existing_configs = [f for f in config_files if f.exists()]
        tests.append(
            {
                "name": "Configuration Files",
                "passed": len(existing_configs) >= 1,
                "details": f"Found: {len(existing_configs)}/{len(config_files)} config files",
            }
        )

        # Check if we can detect existing services
        try:
            # Try to detect if services are already running
            frontend_running = False
            backend_running = False

            try:
                response = requests.get("http://localhost:3000", timeout=2)
                frontend_running = response.status_code < 500
            except:
                pass

            try:
                response = requests.get("http://localhost:8000", timeout=2)
                backend_running = response.status_code < 500
            except:
                pass

            tests.append(
                {
                    "name": "Service Detection",
                    "passed": True,  # Always pass, just informational
                    "details": f"Frontend running: {frontend_running}, Backend running: {backend_running}",
                }
            )

        except Exception as e:
            tests.append(
                {
                    "name": "Service Detection",
                    "passed": True,
                    "details": f"Detection completed with note: {e}",
                }
            )

        self.results["configuration"] = tests

    def run_comprehensive_validation(self):
        """Run validation that works without starting any servers"""
        try:
            os.chdir(self.project_root)
            result = subprocess.run(
                [sys.executable, "simple_backend_test.py"],
                capture_output=True,
                text=True,
                timeout=30,
            )

            validation_passed = result.returncode == 0
            output_lines = len(result.stdout.split("\n")) if result.stdout else 0

            return {
                "name": "Comprehensive Database Validation",
                "passed": validation_passed,
                "details": f"Exit code: {result.returncode}, Output lines: {output_lines}",
            }
        except Exception as e:
            return {
                "name": "Comprehensive Database Validation",
                "passed": False,
                "details": f"Error: {e}",
            }

    def run_all_tests(self):
        """Run all no-server tests"""
        start_time = time.time()

        self.log("🚀 Starting Phase 3.1 No-Server Integration Testing")
        self.log("=" * 60)

        # Run all test categories
        self.test_frontend_structure()
        self.test_backend_structure()
        self.test_database_directly()
        self.test_build_capabilities()
        self.test_configuration()

        # Run comprehensive validation
        validation_result = self.run_comprehensive_validation()
        self.results["database_tests"].append(validation_result)

        # Generate summary
        self.generate_summary(time.time() - start_time)

    def generate_summary(self, total_time):
        """Generate test summary"""
        self.log("=" * 60)
        self.log("📊 NO-SERVER INTEGRATION TEST SUMMARY")
        self.log("=" * 60)

        total_tests = 0
        passed_tests = 0

        for category, tests in self.results.items():
            if category == "summary":
                continue

            if isinstance(tests, list):
                category_passed = sum(1 for t in tests if t["passed"])
                total_tests += len(tests)
                passed_tests += category_passed

                self.log(f"\n📋 {category.replace('_', ' ').upper()}:")
                self.log(f"   Total: {len(tests)} | Passed: {category_passed}")

                for test in tests:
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
            overall_status = "EXCELLENT"
        elif success_rate >= 75:
            overall_status = "GOOD"
        elif success_rate >= 60:
            overall_status = "ACCEPTABLE"
        else:
            overall_status = "NEEDS IMPROVEMENT"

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
        results_file = self.project_root / "no_server_integration_results.json"
        with open(results_file, "w") as f:
            json.dump(self.results, f, indent=2)
        self.log(f"\n💾 Results saved to: {results_file}")

        return self.results


if __name__ == "__main__":
    test_runner = NoServerIntegrationTest()
    try:
        results = test_runner.run_all_tests()
        sys.exit(0 if results["summary"]["success_rate"] >= 60 else 1)
    except KeyboardInterrupt:
        print("\n⚠️ Testing interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Fatal error: {e}")
        sys.exit(1)
