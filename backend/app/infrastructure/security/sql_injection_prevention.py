"""
SQL injection prevention utilities and sanitization functions.
Provides input validation and sanitization to prevent SQL injection attacks.
"""

import html
import logging
import re
from typing import Any, Dict, List, Optional, Union

from sqlalchemy import text
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)


class SQLInjectionPrevention:
    """SQL injection prevention utilities."""

    # Common SQL injection patterns
    SQL_INJECTION_PATTERNS = [
        r"(\b(union|select|insert|update|delete|drop|create|alter|exec|execute)\s)",
        r"(--|\#|\/\*|\*\/)",
        r"(\bor\b.*=.*\bor\b)",
        r"(\band\b.*=.*\band\b)",
        r"(\'|\")(\s*)(union|select|insert|update|delete|drop|create|alter)",
        r"(\;.*\b(drop|delete|update|insert)\b)",
        r"(\bxp_cmdshell\b)",
        r"(\bsp_executesql\b)",
        r"(\beval\s*\()",
        r"(script\s*>)",
    ]

    @staticmethod
    def sanitize_input(value: str) -> str:
        """
        Sanitize input string to prevent SQL injection.

        Args:
            value: Input string to sanitize

        Returns:
            Sanitized string
        """
        if not isinstance(value, str):
            return str(value)

        # Remove null bytes
        value = value.replace("\x00", "")

        # HTML escape the input
        value = html.escape(value)

        # Remove potentially dangerous characters
        value = re.sub(r'[<>"\']', "", value)

        # Limit length to prevent buffer overflow attacks
        if len(value) > 1000:
            value = value[:1000]
            logger.warning(
                f"Input truncated due to excessive length: {len(value)} characters"
            )

        return value.strip()

    @staticmethod
    def validate_search_input(search_term: str) -> bool:
        """
        Validate search input for potential SQL injection.

        Args:
            search_term: Search term to validate

        Returns:
            True if safe, False if potentially malicious
        """
        if not search_term:
            return True

        search_lower = search_term.lower()

        # Check against SQL injection patterns
        for pattern in SQLInjectionPrevention.SQL_INJECTION_PATTERNS:
            if re.search(pattern, search_lower, re.IGNORECASE):
                logger.warning(
                    f"Potential SQL injection attempt detected: {search_term}"
                )
                return False

        return True

    @staticmethod
    def sanitize_dict(data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Sanitize all string values in a dictionary.

        Args:
            data: Dictionary to sanitize

        Returns:
            Sanitized dictionary
        """
        sanitized = {}
        for key, value in data.items():
            if isinstance(value, str):
                sanitized[key] = SQLInjectionPrevention.sanitize_input(value)
            elif isinstance(value, dict):
                sanitized[key] = SQLInjectionPrevention.sanitize_dict(value)
            elif isinstance(value, list):
                sanitized[key] = [
                    (
                        SQLInjectionPrevention.sanitize_input(item)
                        if isinstance(item, str)
                        else item
                    )
                    for item in value
                ]
            else:
                sanitized[key] = value

        return sanitized

    @staticmethod
    def safe_like_query(value: str) -> str:
        """
        Create a safe LIKE query parameter by escaping special characters.

        Args:
            value: Value to make safe for LIKE queries

        Returns:
            Escaped value safe for LIKE queries
        """
        if not value:
            return ""

        # Escape special LIKE characters
        value = value.replace("\\", "\\\\")
        value = value.replace("%", "\\%")
        value = value.replace("_", "\\_")
        value = value.replace("[", "\\[")

        return value

    @staticmethod
    def validate_column_name(column_name: str, allowed_columns: List[str]) -> bool:
        """
        Validate column name against allowed columns list.

        Args:
            column_name: Column name to validate
            allowed_columns: List of allowed column names

        Returns:
            True if column is allowed, False otherwise
        """
        if not column_name or column_name not in allowed_columns:
            logger.warning(f"Invalid column name attempted: {column_name}")
            return False

        return True

    @staticmethod
    def safe_order_by(
        column: str, direction: str, allowed_columns: List[str]
    ) -> Optional[str]:
        """
        Create a safe ORDER BY clause.

        Args:
            column: Column name to sort by
            direction: Sort direction (asc/desc)
            allowed_columns: List of allowed column names

        Returns:
            Safe ORDER BY clause or None if invalid
        """
        if not SQLInjectionPrevention.validate_column_name(column, allowed_columns):
            return None

        if direction.lower() not in ["asc", "desc"]:
            logger.warning(f"Invalid sort direction: {direction}")
            return None

        return f"{column} {direction.upper()}"


def prevent_sql_injection(func):
    """
    Decorator to prevent SQL injection in function parameters.

    Args:
        func: Function to protect

    Returns:
        Protected function
    """

    def wrapper(*args, **kwargs):
        # Sanitize string arguments
        sanitized_args = []
        for arg in args:
            if isinstance(arg, str):
                sanitized_args.append(SQLInjectionPrevention.sanitize_input(arg))
            else:
                sanitized_args.append(arg)

        # Sanitize keyword arguments
        sanitized_kwargs = {}
        for key, value in kwargs.items():
            if isinstance(value, str):
                sanitized_kwargs[key] = SQLInjectionPrevention.sanitize_input(value)
            elif isinstance(value, dict):
                sanitized_kwargs[key] = SQLInjectionPrevention.sanitize_dict(value)
            else:
                sanitized_kwargs[key] = value

        return func(*sanitized_args, **sanitized_kwargs)

    return wrapper


class SecureQueryBuilder:
    """Secure query builder using parameterized queries."""

    def __init__(self, session: Session):
        self.session = session

    def safe_search_query(
        self,
        base_query: str,
        search_fields: List[str],
        search_term: str,
        allowed_columns: List[str],
    ) -> str:
        """
        Build a safe search query using parameterized statements.

        Args:
            base_query: Base SQL query
            search_fields: Fields to search in
            search_term: Term to search for
            allowed_columns: List of allowed column names

        Returns:
            Safe parameterized query
        """
        if not SQLInjectionPrevention.validate_search_input(search_term):
            raise ValueError("Invalid search term")

        # Validate all search fields
        for field in search_fields:
            if not SQLInjectionPrevention.validate_column_name(field, allowed_columns):
                raise ValueError(f"Invalid search field: {field}")

        # Build safe LIKE conditions
        search_conditions = []
        for field in search_fields:
            search_conditions.append(f"{field} LIKE :search_term")

        where_clause = " OR ".join(search_conditions)

        return f"{base_query} WHERE {where_clause}"

    def execute_safe_query(self, query: str, params: Dict[str, Any]):
        """
        Execute a parameterized query safely.

        Args:
            query: SQL query with parameters
            params: Query parameters

        Returns:
            Query result
        """
        # Sanitize parameters
        safe_params = SQLInjectionPrevention.sanitize_dict(params)

        try:
            return self.session.execute(text(query), safe_params)
        except Exception as e:
            logger.error(f"Query execution failed: {e}")
            raise
