#!/usr/bin/env python3
"""
Phase 1 Comprehensive Verification Script
==========================================

This script performs exhaustive validation of all Phase 1 components
to ensure the MemberHub foundation is error-free and production-ready.
"""

import sys
import asyncio
import traceback
from datetime import datetime
from pathlib import Path
import importlib
import inspect

# Add the backend directory to Python path
sys.path.insert(0, str(Path(__file__).parent))


def print_header(title: str):
    """Print a formatted header."""
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}")


def print_section(title: str):
    """Print a formatted section header."""
    print(f"\n{'-'*40}")
    print(f"  {title}")
    print(f"{'-'*40}")


def print_result(test_name: str, success: bool, details: str = ""):
    """Print test result with consistent formatting."""
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status} | {test_name}")
    if details:
        print(f"     {details}")


class Phase1Validator:
    """Comprehensive Phase 1 validation suite."""

    def __init__(self):
        self.results = []
        self.errors = []

    def add_result(self, test_name: str, success: bool, details: str = ""):
        """Add a test result."""
        self.results.append({"test": test_name, "success": success, "details": details})
        print_result(test_name, success, details)

    def add_error(self, test_name: str, error: Exception):
        """Add an error result."""
        error_msg = f"{type(error).__name__}: {str(error)}"
        self.errors.append(
            {"test": test_name, "error": error_msg, "traceback": traceback.format_exc()}
        )
        self.add_result(test_name, False, error_msg)

    # ========================================
    # 1. IMPORTS AND DEPENDENCIES VALIDATION
    # ========================================

    def validate_imports(self):
        """Validate all critical imports work correctly."""
        print_section("1. Import Validation")

        critical_imports = [
            ("app.main", "FastAPI Application"),
            ("app.config", "Configuration Management"),
            ("app.dependencies", "Dependency Injection"),
            ("app.schemas", "Pydantic Schemas"),
            ("app.db.database", "Database Connection"),
            ("app.db.models", "SQLAlchemy Models"),
            ("app.domain.entities.user", "User Entity"),
            ("app.domain.entities.church", "Church Entity"),
            ("app.domain.entities.member", "Member Entity"),
            ("app.domain.entities.event", "Event Entity"),
            ("app.domain.repositories.interfaces", "Repository Interfaces"),
            (
                "app.infrastructure.database.repositories.sqlalchemy_user_repository",
                "SQLAlchemy User Repository",
            ),
            ("app.infrastructure.security.jwt_service", "JWT Authentication Service"),
            ("app.infrastructure.security.jwt_handler", "JWT Handler"),
            ("app.application.services.auth_service", "Authentication Service"),
            ("app.presentation.api.v1.auth", "Authentication API"),
        ]

        for module_name, description in critical_imports:
            try:
                importlib.import_module(module_name)
                self.add_result(f"Import {description}", True)
            except Exception as e:
                self.add_error(f"Import {description}", e)

    # ========================================
    # 2. DATABASE SCHEMA VALIDATION
    # ========================================

    def validate_database_schema(self):
        """Validate database schema and models."""
        print_section("2. Database Schema Validation")

        try:
            from app.db.models import (
                User as UserModel,
                Church as ChurchModel,
                Member as MemberModel,
                Event as EventModel,
                Activity as ActivityModel,
                Role as RoleModel,
                UserRole as UserRoleModel,
                EventAttendance as EventAttendanceModel,
                Base,
            )
            from sqlalchemy import create_engine, inspect
            from sqlalchemy.pool import StaticPool

            # Create in-memory database for testing
            engine = create_engine(
                "sqlite:///:memory:",
                poolclass=StaticPool,
                connect_args={"check_same_thread": False},
            )

            # Create all tables
            Base.metadata.create_all(bind=engine)
            inspector = inspect(engine)

            # Expected tables
            expected_tables = {
                "users",
                "churches",
                "members",
                "events",
                "activities",
                "roles",
                "user_roles",
                "event_attendance",
            }

            actual_tables = set(inspector.get_table_names())

            # Validate all tables exist
            for table in expected_tables:
                if table in actual_tables:
                    self.add_result(f"Table '{table}' exists", True)
                else:
                    self.add_result(f"Table '{table}' exists", False, "Table missing")

            # Validate table relationships
            self.validate_foreign_keys(inspector)

            # Validate indexes
            self.validate_indexes(inspector)

        except Exception as e:
            self.add_error("Database Schema Creation", e)

    def validate_foreign_keys(self, inspector):
        """Validate foreign key relationships."""
        expected_fks = {
            "users": ["church_id"],
            "members": ["user_id", "church_id", "created_by"],
            "events": ["church_id", "created_by"],
            "activities": ["member_id", "church_id", "event_id", "logged_by"],
            "user_roles": ["user_id", "role_id", "church_id"],
            "event_attendance": [
                "event_id",
                "member_id",
                "registered_by",
                "recorded_by",
            ],
        }

        for table, expected_fk_columns in expected_fks.items():
            try:
                fks = inspector.get_foreign_keys(table)
                fk_columns = [
                    fk["constrained_columns"][0]
                    for fk in fks
                    if fk["constrained_columns"]
                ]

                for expected_fk in expected_fk_columns:
                    if expected_fk in fk_columns:
                        self.add_result(f"FK {table}.{expected_fk}", True)
                    else:
                        self.add_result(
                            f"FK {table}.{expected_fk}", False, "Foreign key missing"
                        )

            except Exception as e:
                self.add_error(f"FK validation for {table}", e)

    def validate_indexes(self, inspector):
        """Validate database indexes."""
        expected_indexes = {
            "users": ["ix_users_email", "ix_users_username"],
            "churches": ["ix_churches_name"],
            "members": [
                "ix_members_email",
                "ix_members_first_name",
                "ix_members_last_name",
            ],
            "events": ["ix_events_title", "ix_events_event_date"],
        }

        for table, expected_idx_names in expected_indexes.items():
            try:
                indexes = inspector.get_indexes(table)
                idx_names = [idx["name"] for idx in indexes]

                for expected_idx in expected_idx_names:
                    if expected_idx in idx_names:
                        self.add_result(f"Index {expected_idx}", True)
                    else:
                        self.add_result(f"Index {expected_idx}", False, "Index missing")

            except Exception as e:
                self.add_error(f"Index validation for {table}", e)

    # ========================================
    # 3. DOMAIN ENTITIES VALIDATION
    # ========================================

    def validate_domain_entities(self):
        """Validate domain entities structure and methods."""
        print_section("3. Domain Entities Validation")

        try:
            from app.domain.entities.user import User
            from app.domain.entities.church import Church
            from app.domain.entities.member import Member
            from app.domain.entities.event import Event

            # Test User entity
            self.validate_entity_structure(
                User,
                "User",
                [
                    "id",
                    "email",
                    "username",
                    "first_name",
                    "last_name",
                    "role",
                    "church_id",
                    "is_active",
                ],
            )

            # Test Church entity
            self.validate_entity_structure(
                Church,
                "Church",
                ["id", "name", "address", "phone", "email", "is_active"],
            )

            # Test Member entity
            self.validate_entity_structure(
                Member,
                "Member",
                [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                    "church_id",
                    "membership_date",
                    "status",
                ],
            )

            # Test Event entity
            self.validate_entity_structure(
                Event,
                "Event",
                ["id", "title", "description", "event_date", "church_id", "status"],
            )

        except Exception as e:
            self.add_error("Domain Entities Validation", e)

    def validate_entity_structure(
        self, entity_class, name: str, required_attributes: list
    ):
        """Validate entity has required attributes."""
        try:
            # Check if class exists and is properly defined
            if not inspect.isclass(entity_class):
                self.add_result(
                    f"Entity {name} class definition", False, "Not a valid class"
                )
                return

            self.add_result(f"Entity {name} class definition", True)

            # Check required attributes exist
            for attr in required_attributes:
                if hasattr(entity_class, attr):
                    self.add_result(f"Entity {name}.{attr}", True)
                else:
                    self.add_result(f"Entity {name}.{attr}", False, "Attribute missing")

        except Exception as e:
            self.add_error(f"Entity {name} structure validation", e)

    # ========================================
    # 4. REPOSITORY INTERFACES VALIDATION
    # ========================================

    def validate_repositories(self):
        """Validate repository interfaces and implementations."""
        print_section("4. Repository Validation")

        try:
            from app.domain.repositories.interfaces import IUserRepository
            from app.infrastructure.database.repositories.sqlalchemy_user_repository import (
                SQLAlchemyUserRepository,
            )

            # Validate interface definition
            self.validate_repository_interface(
                IUserRepository,
                "IUserRepository",
                [
                    "get_by_id",
                    "get_by_email",
                    "get_by_username",
                    "create",
                    "update",
                    "delete",
                ],
            )

            # Validate implementation
            self.validate_repository_implementation(
                SQLAlchemyUserRepository, "SQLAlchemyUserRepository", IUserRepository
            )

        except Exception as e:
            self.add_error("Repository Validation", e)

    def validate_repository_interface(
        self, interface_class, name: str, required_methods: list
    ):
        """Validate repository interface has required methods."""
        try:
            for method in required_methods:
                if hasattr(interface_class, method):
                    self.add_result(f"Interface {name}.{method}", True)
                else:
                    self.add_result(
                        f"Interface {name}.{method}", False, "Method missing"
                    )
        except Exception as e:
            self.add_error(f"Interface {name} validation", e)

    def validate_repository_implementation(
        self, impl_class, name: str, interface_class
    ):
        """Validate repository implementation."""
        try:
            # Check if implementation follows interface
            if issubclass(impl_class, interface_class):
                self.add_result(f"Implementation {name} follows interface", True)
            else:
                self.add_result(
                    f"Implementation {name} follows interface",
                    False,
                    "Does not implement interface",
                )

        except Exception as e:
            self.add_error(f"Implementation {name} validation", e)

    # ========================================
    # 5. SERVICES VALIDATION
    # ========================================

    def validate_services(self):
        """Validate application and domain services."""
        print_section("5. Services Validation")

        try:
            from app.application.services.auth_service import AuthService
            from app.infrastructure.security.jwt_service import JWTAuthenticationService
            from app.infrastructure.security.jwt_handler import JWTHandler

            # Validate AuthService
            self.validate_service_methods(
                AuthService, "AuthService", ["authenticate_user", "create_user"]
            )

            # Validate JWTAuthenticationService
            self.validate_service_methods(
                JWTAuthenticationService,
                "JWTAuthenticationService",
                [
                    "create_access_token",
                    "verify_token",
                    "hash_password",
                    "verify_password",
                ],
            )

            # Validate JWTHandler
            self.validate_service_methods(
                JWTHandler,
                "JWTHandler",
                ["encode_token", "decode_token", "hash_password", "verify_password"],
            )

        except Exception as e:
            self.add_error("Services Validation", e)

    def validate_service_methods(
        self, service_class, name: str, required_methods: list
    ):
        """Validate service has required methods."""
        try:
            for method in required_methods:
                if hasattr(service_class, method):
                    self.add_result(f"Service {name}.{method}", True)
                else:
                    self.add_result(f"Service {name}.{method}", False, "Method missing")
        except Exception as e:
            self.add_error(f"Service {name} validation", e)

    # ========================================
    # 6. API ENDPOINTS VALIDATION
    # ========================================

    def validate_api_endpoints(self):
        """Validate API endpoints and routing."""
        print_section("6. API Endpoints Validation")

        try:
            from app.main import app
            from fastapi.testclient import TestClient

            client = TestClient(app)

            # Test OpenAPI documentation endpoint
            response = client.get("/docs")
            self.add_result(
                "OpenAPI Documentation (/docs)", response.status_code == 200
            )

            # Test API documentation endpoint
            response = client.get("/redoc")
            self.add_result("ReDoc Documentation (/redoc)", response.status_code == 200)

            # Test OpenAPI JSON endpoint
            response = client.get("/openapi.json")
            self.add_result("OpenAPI JSON (/openapi.json)", response.status_code == 200)

            # Validate authentication endpoints exist
            auth_endpoints = [
                ("/api/v1/auth/login", "POST"),
                ("/api/v1/auth/logout", "POST"),
                ("/api/v1/auth/me", "GET"),
            ]

            for endpoint, method in auth_endpoints:
                self.validate_endpoint_exists(client, endpoint, method)

        except Exception as e:
            self.add_error("API Endpoints Validation", e)

    def validate_endpoint_exists(self, client, endpoint: str, method: str):
        """Validate specific endpoint exists and is accessible."""
        try:
            if method == "GET":
                response = client.get(endpoint)
            elif method == "POST":
                response = client.post(endpoint, json={})

            # Endpoint exists if we don't get 404
            exists = response.status_code != 404
            self.add_result(f"Endpoint {method} {endpoint}", exists)

        except Exception as e:
            self.add_error(f"Endpoint {method} {endpoint}", e)

    # ========================================
    # 7. CONFIGURATION VALIDATION
    # ========================================

    def validate_configuration(self):
        """Validate application configuration."""
        print_section("7. Configuration Validation")

        try:
            from app.config import get_settings, Settings

            settings = get_settings()

            # Validate essential settings exist
            essential_settings = [
                "SECRET_KEY",
                "DATABASE_URL",
                "ACCESS_TOKEN_EXPIRE_MINUTES",
                "ALGORITHM",
            ]

            for setting in essential_settings:
                if hasattr(settings, setting.lower()) and getattr(
                    settings, setting.lower()
                ):
                    self.add_result(f"Setting {setting}", True)
                else:
                    self.add_result(
                        f"Setting {setting}", False, "Setting missing or empty"
                    )

            # Validate settings types
            if isinstance(settings.access_token_expire_minutes, int):
                self.add_result("ACCESS_TOKEN_EXPIRE_MINUTES type", True)
            else:
                self.add_result(
                    "ACCESS_TOKEN_EXPIRE_MINUTES type", False, "Should be integer"
                )

        except Exception as e:
            self.add_error("Configuration Validation", e)

    # ========================================
    # 8. DEPENDENCY INJECTION VALIDATION
    # ========================================

    def validate_dependency_injection(self):
        """Validate dependency injection setup."""
        print_section("8. Dependency Injection Validation")

        try:
            from app.dependencies import get_db, get_user_repository, get_auth_service

            # Validate dependency functions exist
            dependencies = [
                (get_db, "Database Session"),
                (get_user_repository, "User Repository"),
                (get_auth_service, "Authentication Service"),
            ]

            for dep_func, name in dependencies:
                if callable(dep_func):
                    self.add_result(f"Dependency {name}", True)
                else:
                    self.add_result(f"Dependency {name}", False, "Not callable")

        except Exception as e:
            self.add_error("Dependency Injection Validation", e)

    # ========================================
    # 9. SECURITY VALIDATION
    # ========================================

    def validate_security(self):
        """Validate security implementations."""
        print_section("9. Security Validation")

        try:
            from app.infrastructure.security.jwt_handler import JWTHandler

            jwt_handler = JWTHandler()

            # Test password hashing
            test_password = "test_password_123"
            hashed = jwt_handler.hash_password(test_password)

            if hashed and hashed != test_password:
                self.add_result("Password Hashing", True)
            else:
                self.add_result(
                    "Password Hashing", False, "Password not properly hashed"
                )

            # Test password verification
            if jwt_handler.verify_password(test_password, hashed):
                self.add_result("Password Verification", True)
            else:
                self.add_result(
                    "Password Verification", False, "Password verification failed"
                )

            # Test JWT token creation
            token = jwt_handler.encode_token(user_id=1, username="testuser")

            if token and isinstance(token, str) and len(token) > 100:
                self.add_result("JWT Token Creation", True)
            else:
                self.add_result(
                    "JWT Token Creation", False, "Token not created properly"
                )

            # Test JWT token verification
            payload = jwt_handler.decode_token(token)
            if payload and payload.get("user_id") == 1:
                self.add_result("JWT Token Verification", True)
            else:
                self.add_result(
                    "JWT Token Verification", False, "Token verification failed"
                )

        except Exception as e:
            self.add_error("Security Validation", e)

    # ========================================
    # 10. COMPREHENSIVE INTEGRATION TEST
    # ========================================

    def validate_integration(self):
        """Comprehensive integration test."""
        print_section("10. Integration Test")

        try:
            from app.main import app
            from fastapi.testclient import TestClient
            from app.db.models import Base
            from sqlalchemy import create_engine
            from sqlalchemy.orm import sessionmaker
            from sqlalchemy.pool import StaticPool
            from app.dependencies import get_db

            # Create test database
            engine = create_engine(
                "sqlite:///:memory:",
                poolclass=StaticPool,
                connect_args={"check_same_thread": False},
            )
            TestingSessionLocal = sessionmaker(
                autocommit=False, autoflush=False, bind=engine
            )
            Base.metadata.create_all(bind=engine)

            # Override database dependency
            def override_get_db():
                try:
                    db = TestingSessionLocal()
                    yield db
                finally:
                    db.close()

            app.dependency_overrides[get_db] = override_get_db

            client = TestClient(app)

            # Test full authentication flow
            self.test_full_auth_flow(client)

            # Clean up
            app.dependency_overrides.clear()

        except Exception as e:
            self.add_error("Integration Test", e)

    def test_full_auth_flow(self, client):
        """Test complete authentication flow."""
        try:
            # Test login with invalid credentials
            response = client.post(
                "/api/v1/auth/login",
                json={
                    "username": "nonexistent",
                    "password": "wrong",
                    "remember_me": False,
                },
            )

            if response.status_code in [401, 422]:
                self.add_result("Login with invalid credentials", True)
            else:
                self.add_result(
                    "Login with invalid credentials",
                    False,
                    f"Expected 401/422, got {response.status_code}",
                )

            # Test accessing protected endpoint without token
            response = client.get("/api/v1/auth/me")
            if response.status_code in [401, 403]:
                self.add_result("Protected endpoint without auth", True)
            else:
                self.add_result(
                    "Protected endpoint without auth",
                    False,
                    f"Expected 401/403, got {response.status_code}",
                )

        except Exception as e:
            self.add_error("Full Auth Flow Test", e)

    # ========================================
    # MAIN VALIDATION RUNNER
    # ========================================

    def run_all_validations(self):
        """Run all Phase 1 validations."""
        print_header("PHASE 1 COMPREHENSIVE VALIDATION")
        print(f"Timestamp: {datetime.now().isoformat()}")
        print(f"Python Path: {sys.executable}")
        print(f"Working Directory: {Path.cwd()}")

        # Run all validation suites
        validation_suites = [
            ("Import Validation", self.validate_imports),
            ("Database Schema", self.validate_database_schema),
            ("Domain Entities", self.validate_domain_entities),
            ("Repository Layer", self.validate_repositories),
            ("Service Layer", self.validate_services),
            ("API Endpoints", self.validate_api_endpoints),
            ("Configuration", self.validate_configuration),
            ("Dependency Injection", self.validate_dependency_injection),
            ("Security Layer", self.validate_security),
            ("Integration Tests", self.validate_integration),
        ]

        for suite_name, suite_func in validation_suites:
            try:
                suite_func()
            except Exception as e:
                self.add_error(f"Validation Suite: {suite_name}", e)

        # Generate final report
        self.generate_final_report()

    def generate_final_report(self):
        """Generate comprehensive validation report."""
        print_header("VALIDATION SUMMARY")

        total_tests = len(self.results)
        passed_tests = sum(1 for r in self.results if r["success"])
        failed_tests = total_tests - passed_tests

        print(f"📊 Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"📈 Success Rate: {(passed_tests/total_tests*100):.1f}%")

        if failed_tests == 0:
            print(f"\n🎉 ALL TESTS PASSED! Phase 1 is fully validated and error-free.")
        else:
            print(f"\n⚠️  {failed_tests} tests failed. Review errors below:")

            print_section("Failed Tests Details")
            for result in self.results:
                if not result["success"]:
                    print(f"❌ {result['test']}: {result['details']}")

        if self.errors:
            print_section("Error Details")
            for error in self.errors:
                print(f"\n🔍 {error['test']}:")
                print(f"   Error: {error['error']}")
                if "--verbose" in sys.argv:
                    print(f"   Traceback:\n{error['traceback']}")

        print_header("PHASE 1 VALIDATION COMPLETE")

        # Return success status
        return failed_tests == 0


def main():
    """Main validation runner."""
    validator = Phase1Validator()
    success = validator.run_all_validations()

    # Exit with appropriate code
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
