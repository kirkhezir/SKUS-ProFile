#!/usr/bin/env python3
"""
Alternative backend startup with compatibility handling
"""

import sys
import os
from pathlib import Path
import subprocess
import time

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

# Set environment variables for staging
os.environ.setdefault("DATABASE_URL", "sqlite:///./staging.db")
os.environ.setdefault("ENVIRONMENT", "staging")


def test_imports():
    """Test critical imports before starting server"""
    try:
        print("🔍 Testing FastAPI imports...")
        import fastapi

        print(f"✅ FastAPI {fastapi.__version__} available")

        import uvicorn

        print(f"✅ Uvicorn {uvicorn.__version__} available")

        import pydantic

        print(f"✅ Pydantic {pydantic.__version__} available")

        return True
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False


def start_with_fallback():
    """Start server with fallback methods"""
    print("🚀 Starting MemberHub Backend Server (Compatibility Mode)")
    print(f"📁 Backend directory: {backend_dir}")
    print(f"🗄️ Database: {os.environ.get('DATABASE_URL')}")
    print(f"🌍 Environment: {os.environ.get('ENVIRONMENT')}")
    print("-" * 50)

    if not test_imports():
        print("❌ Critical imports failed. Backend cannot start.")
        print("💡 This is likely due to Python 3.13 compatibility issues.")
        print("💡 Frontend will still work with static data.")
        return False

    try:
        # Method 1: Direct uvicorn import
        print("🔄 Attempting direct uvicorn startup...")
        import uvicorn

        uvicorn.run(
            "app.main:app",
            host="127.0.0.1",  # Localhost only for compatibility
            port=8000,
            reload=False,  # Disable reload to avoid issues
            log_level="info",
            access_log=True,
            workers=1,
        )
        return True

    except Exception as e:
        print(f"❌ Direct startup failed: {e}")

        try:
            # Method 2: Command line uvicorn
            print("🔄 Attempting command line uvicorn...")
            cmd = [
                sys.executable,
                "-m",
                "uvicorn",
                "app.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                "8000",
                "--log-level",
                "info",
            ]
            subprocess.run(cmd, cwd=backend_dir, check=True)
            return True

        except Exception as e2:
            print(f"❌ Command line startup failed: {e2}")

            try:
                # Method 3: Simple HTTP server fallback
                print("🔄 Attempting simple HTTP server fallback...")
                from http.server import HTTPServer, SimpleHTTPRequestHandler
                import json

                class APIHandler(SimpleHTTPRequestHandler):
                    def do_GET(self):
                        if self.path == "/api/v1/health":
                            self.send_response(200)
                            self.send_header("Content-type", "application/json")
                            self.send_header("Access-Control-Allow-Origin", "*")
                            self.end_headers()
                            response = {
                                "status": "ok",
                                "message": "Fallback server running",
                            }
                            self.wfile.write(json.dumps(response).encode())
                        else:
                            self.send_response(404)
                            self.end_headers()

                server = HTTPServer(("127.0.0.1", 8000), APIHandler)
                print("🌐 Fallback HTTP server running on http://127.0.0.1:8000")
                print("💡 Limited functionality - only health check available")
                server.serve_forever()
                return True

            except Exception as e3:
                print(f"❌ All startup methods failed: {e3}")
                return False


if __name__ == "__main__":
    try:
        success = start_with_fallback()
        if not success:
            print("\n❌ Backend startup failed completely")
            print("💡 Frontend can still run independently")
            sys.exit(1)
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
        sys.exit(0)
