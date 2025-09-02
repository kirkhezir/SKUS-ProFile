#!/usr/bin/env python3
"""
Simple backend startup script for Phase 3.1
"""

import sys
import os
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

# Set environment variables for staging
os.environ.setdefault("DATABASE_URL", "sqlite:///./staging.db")
os.environ.setdefault("ENVIRONMENT", "staging")

if __name__ == "__main__":
    import uvicorn

    print("🚀 Starting MemberHub Backend Server (Phase 3.1 Staging)")
    print(f"📁 Backend directory: {backend_dir}")
    print(f"🗄️ Database: {os.environ.get('DATABASE_URL')}")
    print(f"🌍 Environment: {os.environ.get('ENVIRONMENT')}")

    try:
        uvicorn.run(
            "app.main:app", host="0.0.0.0", port=8000, reload=True, log_level="info"
        )
    except Exception as e:
        print(f"❌ Error starting backend: {e}")
        sys.exit(1)
