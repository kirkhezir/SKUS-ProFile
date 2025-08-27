#!/usr/bin/env python3
"""
Simple test script to verify the authentication endpoints are working.
"""
import time
import requests
import json


def test_auth():
    """Test authentication endpoint."""
    base_url = "http://127.0.0.1:8080"

    # Wait a moment for server to be ready
    time.sleep(1)

    # Test login
    login_data = {"username": "admin", "password": "admin123", "remember_me": False}

    try:
        print("Testing login endpoint...")
        response = requests.post(
            f"{base_url}/api/v1/auth/login", json=login_data, timeout=10
        )
        print(f"Status Code: {response.status_code}")

        if response.status_code == 200:
            result = response.json()
            print("✅ Login successful!")
            print(f"Access Token: {result.get('access_token', 'N/A')[:50]}...")
            print(f"Token Type: {result.get('token_type', 'N/A')}")
            return result.get("access_token")
        else:
            print(f"❌ Login failed: {response.text}")
            return None

    except requests.exceptions.RequestException as e:
        print(f"❌ Connection error: {e}")
        return None


def test_protected_endpoint(token):
    """Test protected endpoint with token."""
    if not token:
        print("No token available for protected endpoint test")
        return

    base_url = "http://127.0.0.1:8080"
    headers = {"Authorization": f"Bearer {token}"}

    try:
        print("\nTesting protected /me endpoint...")
        response = requests.get(
            f"{base_url}/api/v1/auth/me", headers=headers, timeout=10
        )
        print(f"Status Code: {response.status_code}")

        if response.status_code == 200:
            result = response.json()
            print("✅ Protected endpoint access successful!")
            print(f"User: {result.get('username', 'N/A')}")
            print(f"Email: {result.get('email', 'N/A')}")
        else:
            print(f"❌ Protected endpoint failed: {response.text}")

    except requests.exceptions.RequestException as e:
        print(f"❌ Connection error: {e}")


if __name__ == "__main__":
    print("🚀 Starting authentication tests...")
    token = test_auth()
    test_protected_endpoint(token)
    print("\n✨ Tests completed!")
