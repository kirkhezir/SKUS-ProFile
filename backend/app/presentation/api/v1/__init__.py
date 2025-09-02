"""
API v1 router configuration
"""

from fastapi import APIRouter

from app.presentation.api.v1 import analytics, auth, churches, events, members

# Create main API router
api_router = APIRouter(prefix="/api/v1")

# Include all sub-routers
api_router.include_router(auth.router)
api_router.include_router(members.router)
api_router.include_router(churches.router)
api_router.include_router(events.router)
api_router.include_router(analytics.router)

__all__ = ["api_router"]
