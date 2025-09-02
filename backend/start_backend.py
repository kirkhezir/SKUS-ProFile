#!/usr/bin/env python3
"""
Simple backend startup script for Phase 3.1
Enhanced for simultaneous frontend/backend operation
"""

import sys
import os
from pathlib import Path
import signal
import time

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

# Set environment variables for staging
os.environ.setdefault("DATABASE_URL", "sqlite:///./staging.db")
os.environ.setdefault("ENVIRONMENT", "staging")


def signal_handler(sig, frame):
    """Handle shutdown signals gracefully"""
    print("\n🛑 Shutting down MemberHub Backend Server...")
    sys.exit(0)


if __name__ == "__main__":
    # Set up signal handlers for graceful shutdown
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

    print("🚀 Starting MemberHub Backend Server (Phase 3.1 Staging)")
    print(f"📁 Backend directory: {backend_dir}")
    print(f"🗄️ Database: {os.environ.get('DATABASE_URL')}")
    print(f"🌍 Environment: {os.environ.get('ENVIRONMENT')}")
    print(f"🌐 Server will run on: http://localhost:8000")
    print(f"📚 API Documentation: http://localhost:8000/docs")
    print("🔄 Auto-reload enabled for development")
    print("⏹️  Press Ctrl+C to stop the server")
    print("-" * 50)

    try:
        import uvicorn

        # Enhanced configuration for development
        uvicorn.run(
            "app.main:app",
            host="0.0.0.0",  # Accept connections from any IP
            port=8000,
            reload=True,  # Enable auto-reload on file changes
            log_level="info",
            access_log=True,
            reload_dirs=[str(backend_dir)],  # Only watch backend directory
            reload_excludes=["*.db", "*.log", "__pycache__", "*.pyc"],
            workers=1,  # Single worker for development
        )
    except ImportError as e:
        print(f"❌ Missing dependency: {e}")
        print("💡 Install with: pip install uvicorn[standard]")
        sys.exit(1)
    except OSError as e:
        if "Address already in use" in str(e):
            print(f"❌ Port 8000 is already in use!")
            print("💡 Stop the existing process or change the port")
            print("🔍 Check with: netstat -ano | findstr :8000")
        else:
            print(f"❌ Network error: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Error starting backend: {e}")
        import traceback

        traceback.print_exc()
        sys.exit(1)
