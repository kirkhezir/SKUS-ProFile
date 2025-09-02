"""
Rate limiting middleware for API protection.
Implements rate limiting to prevent abuse and protect against brute force attacks.
"""

import logging
from typing import Callable

from fastapi import HTTPException, Request, Response, status
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address

logger = logging.getLogger(__name__)

# Create limiter instance
limiter = Limiter(key_func=get_remote_address)


def get_rate_limiter():
    """Get the rate limiter instance."""
    return limiter


def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded):
    """Custom rate limit exceeded handler."""
    logger.warning(
        f"Rate limit exceeded for {get_remote_address(request)}: {exc.detail}"
    )

    # Calculate retry_after from the rate limit string
    retry_after = 60  # Default to 60 seconds
    try:
        # Parse the detail to extract time window
        if "minute" in exc.detail:
            retry_after = 60
        elif "hour" in exc.detail:
            retry_after = 3600
        elif "day" in exc.detail:
            retry_after = 86400
    except:
        pass

    response = JSONResponse(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        content={
            "error": "Rate limit exceeded",
            "detail": f"Too many requests. Limit: {exc.detail}",
            "retry_after": retry_after,
        },
    )
    response.headers["Retry-After"] = str(retry_after)
    return response


# Rate limiting decorators for different types of endpoints
def auth_rate_limit():
    """Rate limit for authentication endpoints - stricter limits"""
    return limiter.limit("5/minute")  # 5 attempts per minute


def api_rate_limit():
    """Rate limit for general API endpoints"""
    return limiter.limit("100/minute")  # 100 requests per minute


def admin_rate_limit():
    """Rate limit for admin endpoints"""
    return limiter.limit("200/minute")  # Higher limit for admin users


def public_rate_limit():
    """Rate limit for public endpoints"""
    return limiter.limit("50/minute")  # Lower limit for public access


def upload_rate_limit():
    """Rate limit for file upload endpoints"""
    return limiter.limit("10/minute")  # Stricter limit for uploads
