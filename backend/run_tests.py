#!/usr/bin/env python3
"""
Test runner script for MemberHub backend.
"""
import os
import sys
import subprocess
from pathlib import Path


def run_command(command: str, description: str) -> bool:
    """Run a command and return success status."""
    print(f"\n🔍 {description}")
    print(f"Running: {command}")

    result = subprocess.run(command, shell=True, capture_output=True, text=True)

    if result.returncode == 0:
        print(f"✅ {description} passed")
        if result.stdout:
            print(result.stdout)
        return True
    else:
        print(f"❌ {description} failed")
        if result.stderr:
            print(result.stderr)
        if result.stdout:
            print(result.stdout)
        return False


def main():
    """Main test runner."""
    print("🧪 MemberHub Backend Test Suite")
    print("=" * 50)

    # Change to backend directory
    backend_dir = Path(__file__).parent
    os.chdir(backend_dir)

    # Check if we're in a virtual environment
    if not os.environ.get("VIRTUAL_ENV"):
        print("⚠️  Warning: Not running in a virtual environment")
        print("Consider activating your virtual environment first")

    success_count = 0
    total_tests = 0

    # Test categories
    test_commands = [
        ("python -m pytest tests/unit -v", "Unit Tests"),
        ("python -m pytest tests/integration -v", "Integration Tests"),
        (
            "python -m pytest tests/ --cov=app --cov-report=term-missing",
            "Test Coverage",
        ),
    ]

    # Quality checks
    quality_commands = [
        ("black --check app tests", "Code Formatting (Black)"),
        ("isort --check-only app tests", "Import Sorting (isort)"),
        ("flake8 app tests", "Code Linting (Flake8)"),
        ("mypy app", "Type Checking (MyPy)"),
    ]

    # Run tests
    print("\n📋 Running Tests...")
    for command, description in test_commands:
        total_tests += 1
        if run_command(command, description):
            success_count += 1

    # Run quality checks
    print("\n📋 Running Quality Checks...")
    for command, description in quality_commands:
        total_tests += 1
        if run_command(command, description):
            success_count += 1

    # Summary
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {success_count}/{total_tests} passed")

    if success_count == total_tests:
        print("🎉 All tests and quality checks passed!")
        return 0
    else:
        print("⚠️  Some tests or quality checks failed")
        return 1


if __name__ == "__main__":
    sys.exit(main())
