#!/usr/bin/env python3
"""
Verification script to test all imports are working correctly.
"""


def test_all_imports():
    """Test all critical imports."""
    import_tests = []

    # Test slowapi imports
    try:
        import slowapi
        from slowapi import Limiter, _rate_limit_exceeded_handler
        from slowapi.util import get_remote_address
        from slowapi.errors import RateLimitExceeded
        from slowapi.middleware import SlowAPIMiddleware

        import_tests.append(("✅ SlowAPI", "All slowapi imports successful"))
    except ImportError as e:
        import_tests.append(("❌ SlowAPI", f"Import failed: {e}"))

    # Test requests import
    try:
        import requests

        import_tests.append(
            ("✅ Requests", f"requests {requests.__version__} imported successfully")
        )
    except ImportError as e:
        import_tests.append(("❌ Requests", f"Import failed: {e}"))

    # Test FastAPI app import
    try:
        from app.main import app
        from app.infrastructure.middleware.rate_limiting import (
            auth_rate_limit,
            api_rate_limit,
        )
        from app.infrastructure.security.sql_injection_prevention import (
            SQLInjectionPrevention,
        )

        import_tests.append(
            ("✅ FastAPI App", "Main application imported successfully")
        )
    except ImportError as e:
        import_tests.append(("❌ FastAPI App", f"Import failed: {e}"))

    # Test other critical dependencies
    try:
        import fastapi
        import sqlalchemy
        import bcrypt
        import jose
        import passlib

        import_tests.append(
            ("✅ Dependencies", "All core dependencies imported successfully")
        )
    except ImportError as e:
        import_tests.append(("❌ Dependencies", f"Import failed: {e}"))

    return import_tests


def main():
    print("🧪 Testing all imports...")
    print("=" * 50)

    results = test_all_imports()

    for status, message in results:
        print(f"{status} {message}")

    # Count results
    success_count = len([r for r in results if r[0].startswith("✅")])
    total_count = len(results)

    print("=" * 50)
    print(f"📊 Results: {success_count}/{total_count} import groups successful")

    if success_count == total_count:
        print("🎉 All imports are working correctly!")
        return True
    else:
        print("⚠️  Some imports have issues that need attention.")
        return False


if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
