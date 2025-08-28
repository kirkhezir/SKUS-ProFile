#!/usr/bin/env python3
"""
Generate a new password hash for 'password' using current bcrypt.
"""

from passlib.context import CryptContext


def generate_hash():
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

    password = "password"
    new_hash = pwd_context.hash(password)

    print(f"Password: {password}")
    print(f"New hash: {new_hash}")

    # Verify it works
    verification = pwd_context.verify(password, new_hash)
    print(f"Verification: {verification}")


if __name__ == "__main__":
    generate_hash()
