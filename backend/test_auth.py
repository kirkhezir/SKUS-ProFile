#!/usr/bin/env python3
"""
Test script to verify authentication functionality.
"""

import requests
import json


# Test authentication endpoint
def test_authentication():
    base_url = "http://127.0.0.1:8000"

    print("🔐 Testing MemberHub Authentication System")
    print("=" * 50)

    # Test login
    print("\n1. Testing Login Endpoint...")
    login_url = f"{base_url}/api/v1/auth/login"
    login_data = {"username": "admin", "password": "admin123", "remember_me": False}

    try:
        response = requests.post(login_url, json=login_data)
        print(f"   Status Code: {response.status_code}")

        if response.status_code == 200:
            login_result = response.json()
            print("   ✅ Login successful!")
            print(f"   🎫 Token Type: {login_result['token_type']}")
            print(f"   ⏰ Expires In: {login_result['expires_in']} seconds")
            print(
                f"   👤 User: {login_result['user']['first_name']} {login_result['user']['last_name']}"
            )
            print(f"   📧 Email: {login_result['user']['email']}")
            print(f"   🔑 Role: {login_result['user']['role']}")
            print(f"   🏛️ Permissions: {login_result['user']['permissions']}")

            access_token = login_result["access_token"]

            # Test /me endpoint
            print("\n2. Testing /me Endpoint...")
            me_url = f"{base_url}/api/v1/auth/me"
            headers = {"Authorization": f"Bearer {access_token}"}

            me_response = requests.get(me_url, headers=headers)
            print(f"   Status Code: {me_response.status_code}")

            if me_response.status_code == 200:
                me_result = me_response.json()
                print("   ✅ User info retrieved successfully!")
                print(
                    f"   👤 Current User: {me_result['first_name']} {me_result['last_name']}"
                )
                print(f"   🆔 User ID: {me_result['id']}")
                print(f"   📧 Email: {me_result['email']}")
                print(f"   🔑 Role: {me_result['role']}")
            else:
                print(f"   ❌ Failed to get user info: {me_response.text}")

            # Test logout
            print("\n3. Testing Logout Endpoint...")
            logout_url = f"{base_url}/api/v1/auth/logout"
            logout_response = requests.post(logout_url, headers=headers)
            print(f"   Status Code: {logout_response.status_code}")

            if logout_response.status_code == 200:
                logout_result = logout_response.json()
                print("   ✅ Logout successful!")
                print(f"   💬 Message: {logout_result['message']}")
            else:
                print(f"   ❌ Logout failed: {logout_response.text}")

        else:
            print(f"   ❌ Login failed: {response.text}")

    except requests.exceptions.ConnectionError:
        print(
            "   ❌ Cannot connect to server. Make sure the server is running on http://127.0.0.1:8000"
        )
    except Exception as e:
        print(f"   ❌ Error: {e}")

    print("\n" + "=" * 50)
    print("🎯 Authentication Test Complete!")


if __name__ == "__main__":
    test_authentication()
