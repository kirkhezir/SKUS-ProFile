"""
Database session management for MemberHub application.
Provides SessionLocal and database session management utilities.
"""

from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.config import settings

# Create SQLAlchemy engine using the database_url from settings
engine = create_engine(settings.database_url, echo=settings.database_echo)

# Create SessionLocal class
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """
    Database dependency.
    Creates a database session for each request and closes it after use.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
