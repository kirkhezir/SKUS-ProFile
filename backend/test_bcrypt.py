#!/usr/bin/env python3
"""
Test bcrypt password verification directly.
"""

from passlib.context import CryptContext


# Test bcrypt functionality
def test_bcrypt():
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

    # The exact password and hash from the test
    password = "password"
    password_hash = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewFaVQy/KVFfqrki"

    print(f"Password: {password}")
    print(f"Hash: {password_hash}")

    # Test verification
    try:
        result = pwd_context.verify(password, password_hash)
        print(f"Verification result: {result}")

        # Also test hashing
        new_hash = pwd_context.hash(password)
        print(f"New hash: {new_hash}")

        verify_new = pwd_context.verify(password, new_hash)
        print(f"Verify new hash: {verify_new}")

    except Exception as e:
        print(f"Error during verification: {e}")
        import traceback

        traceback.print_exc()


if __name__ == "__main__":
    test_bcrypt()
