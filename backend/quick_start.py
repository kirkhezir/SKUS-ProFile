#!/usr/bin/env python3
"""
Quick Phase 3.1 Service Starter
Starts both backend and frontend services for integration testing
"""

import subprocess
import sys
import os
import time
import signal
from pathlib import Path


def start_backend():
    """Start the backend service"""
    backend_dir = Path(__file__).parent
    os.chdir(backend_dir)

    print("🚀 Starting Backend on port 8000...")
    backend_process = subprocess.Popen(
        [sys.executable, "start_backend.py"], cwd=backend_dir
    )

    return backend_process


def start_frontend():
    """Start the frontend service"""
    frontend_dir = Path(__file__).parent.parent / "frontend"

    print("🌐 Starting Frontend on port 3000...")
    frontend_process = subprocess.Popen(
        ["npm", "run", "dev"], cwd=frontend_dir, shell=True
    )

    return frontend_process


def main():
    print("🎯 Phase 3.1 - Starting Services for Integration Testing")
    print("=" * 60)

    # Start services
    backend_proc = start_backend()
    time.sleep(3)  # Give backend time to start
    frontend_proc = start_frontend()

    print("\n⏰ Waiting for services to initialize...")
    time.sleep(5)

    print("\n✅ Services starting...")
    print("🔗 Backend: http://localhost:8000")
    print("🔗 Frontend: http://localhost:3000")
    print("📚 API Docs: http://localhost:8000/docs")

    print("\n⚡ Both services are starting in the background")
    print("Run 'py phase3_dashboard.py --mode once' to check status")
    print("Run 'py integration_test.py' to run backend tests")

    # Return process IDs for monitoring
    return backend_proc, frontend_proc


if __name__ == "__main__":
    backend_proc, frontend_proc = main()
