"""
Church domain entity.
Represents a church location in the system.
"""

from dataclasses import dataclass
from datetime import date, datetime
from typing import Optional


@dataclass
class Church:
    """
    Church domain entity.

    Represents a church location with its basic information
    and administrative details.
    """

    id: Optional[int]
    name: str
    location: str
    address: Optional[str] = None
    phone: Optional[str] = None
    pastor_name: Optional[str] = None
    established_date: Optional[date] = None
    is_active: bool = True
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    def __post_init__(self):
        """Validate church data after initialization."""
        if not self.name or not self.name.strip():
            raise ValueError("Church name is required")

        if not self.location or not self.location.strip():
            raise ValueError("Church location is required")

        # Normalize name and location
        self.name = self.name.strip()
        self.location = self.location.strip()

    @property
    def is_new(self) -> bool:
        """Check if this is a new church (not yet persisted)."""
        return self.id is None

    def activate(self) -> None:
        """Activate the church."""
        self.is_active = True

    def deactivate(self) -> None:
        """Deactivate the church."""
        self.is_active = False

    def update_pastor(self, pastor_name: str) -> None:
        """Update the pastor name."""
        self.pastor_name = pastor_name.strip() if pastor_name else None

    def update_contact_info(
        self, phone: Optional[str] = None, address: Optional[str] = None
    ) -> None:
        """Update church contact information."""
        if phone is not None:
            self.phone = phone.strip() if phone else None
        if address is not None:
            self.address = address.strip() if address else None

    def __str__(self) -> str:
        """String representation of the church."""
        return f"Church(id={self.id}, name='{self.name}', location='{self.location}')"

    def __eq__(self, other) -> bool:
        """Check equality based on church ID."""
        if not isinstance(other, Church):
            return False
        if self.id is None or other.id is None:
            return False
        return self.id == other.id

    def __hash__(self) -> int:
        """Hash based on church ID."""
        return hash(self.id) if self.id else hash((self.name, self.location))
