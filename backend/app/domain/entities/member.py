"""
Member domain entity.
Represents a church member with personal information and membership details.
"""

from dataclasses import dataclass
from datetime import datetime, date
from typing import Optional, List
from enum import Enum


class MembershipStatus(Enum):
    """Member status in the church."""

    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    TRANSFERRED = "TRANSFERRED"
    DECEASED = "DECEASED"


class Gender(Enum):
    """Gender options."""

    MALE = "MALE"
    FEMALE = "FEMALE"
    OTHER = "OTHER"


class MaritalStatus(Enum):
    """Marital status options."""

    SINGLE = "SINGLE"
    MARRIED = "MARRIED"
    DIVORCED = "DIVORCED"
    WIDOWED = "WIDOWED"


@dataclass
class Member:
    """
    Member domain entity.

    Represents a church member with personal information,
    contact details, and membership status.
    """

    id: Optional[int]
    church_id: int
    first_name: str
    last_name: str
    date_of_birth: Optional[date] = None
    gender: Optional[Gender] = None
    marital_status: Optional[MaritalStatus] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    occupation: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    membership_date: Optional[date] = None
    baptism_date: Optional[date] = None
    status: MembershipStatus = MembershipStatus.ACTIVE
    notes: Optional[str] = None
    profile_image_url: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    def __post_init__(self):
        """Validate member data after initialization."""
        if not self.first_name or not self.first_name.strip():
            raise ValueError("First name is required")

        if not self.last_name or not self.last_name.strip():
            raise ValueError("Last name is required")

        if not self.church_id:
            raise ValueError("Church ID is required")

        # Validate email format if provided
        if self.email and "@" not in self.email:
            raise ValueError("Invalid email format")

        # Validate dates
        if self.date_of_birth and self.date_of_birth > date.today():
            raise ValueError("Date of birth cannot be in the future")

        if self.membership_date and self.membership_date > date.today():
            raise ValueError("Membership date cannot be in the future")

        if self.baptism_date and self.baptism_date > date.today():
            raise ValueError("Baptism date cannot be in the future")

        # Validate baptism date not before birth
        if (
            self.date_of_birth
            and self.baptism_date
            and self.baptism_date < self.date_of_birth
        ):
            raise ValueError("Baptism date cannot be before date of birth")

        # Normalize fields
        self.first_name = self.first_name.strip()
        self.last_name = self.last_name.strip()
        if self.email:
            self.email = self.email.strip().lower()
        if self.phone:
            self.phone = self.phone.strip()

    @property
    def is_new(self) -> bool:
        """Check if this is a new member (not yet persisted)."""
        return self.id is None

    @property
    def full_name(self) -> str:
        """Get the member's full name."""
        return f"{self.first_name} {self.last_name}"

    @property
    def age(self) -> Optional[int]:
        """Calculate member's age based on date of birth."""
        if not self.date_of_birth:
            return None

        today = date.today()
        age = today.year - self.date_of_birth.year

        # Adjust if birthday hasn't occurred this year
        if today.month < self.date_of_birth.month or (
            today.month == self.date_of_birth.month
            and today.day < self.date_of_birth.day
        ):
            age -= 1

        return age

    @property
    def is_active(self) -> bool:
        """Check if member is active."""
        return self.status == MembershipStatus.ACTIVE

    @property
    def is_baptized(self) -> bool:
        """Check if member is baptized."""
        return self.baptism_date is not None

    @property
    def membership_duration_years(self) -> Optional[float]:
        """Calculate membership duration in years."""
        if not self.membership_date:
            return None

        today = date.today()
        duration = today - self.membership_date
        return round(duration.days / 365.25, 1)

    def activate(self) -> None:
        """Activate the member."""
        self.status = MembershipStatus.ACTIVE

    def deactivate(self) -> None:
        """Deactivate the member."""
        self.status = MembershipStatus.INACTIVE

    def transfer(self) -> None:
        """Mark member as transferred."""
        self.status = MembershipStatus.TRANSFERRED

    def mark_deceased(self) -> None:
        """Mark member as deceased."""
        self.status = MembershipStatus.DECEASED

    def set_baptism_date(self, baptism_date: date) -> None:
        """
        Set baptism date with validation.

        Args:
            baptism_date: Date of baptism

        Raises:
            ValueError: If baptism date is invalid
        """
        if baptism_date > date.today():
            raise ValueError("Baptism date cannot be in the future")

        if self.date_of_birth and baptism_date < self.date_of_birth:
            raise ValueError("Baptism date cannot be before date of birth")

        self.baptism_date = baptism_date

    def update_contact_info(
        self,
        phone: Optional[str] = None,
        email: Optional[str] = None,
        address: Optional[str] = None,
    ) -> None:
        """
        Update contact information.

        Args:
            phone: New phone number
            email: New email address
            address: New address
        """
        if phone is not None:
            self.phone = phone.strip() if phone else None

        if email is not None:
            if email and "@" not in email:
                raise ValueError("Invalid email format")
            self.email = email.strip().lower() if email else None

        if address is not None:
            self.address = address.strip() if address else None

    def update_emergency_contact(
        self, name: Optional[str], phone: Optional[str]
    ) -> None:
        """
        Update emergency contact information.

        Args:
            name: Emergency contact name
            phone: Emergency contact phone
        """
        self.emergency_contact_name = name.strip() if name else None
        self.emergency_contact_phone = phone.strip() if phone else None

    def is_minor(self) -> bool:
        """Check if member is a minor (under 18 years old)."""
        age = self.age
        return age is not None and age < 18

    def is_senior(self) -> bool:
        """Check if member is a senior (65 years or older)."""
        age = self.age
        return age is not None and age >= 65

    def get_age_group(self) -> str:
        """
        Get age group classification.

        Returns:
            Age group string
        """
        age = self.age
        if age is None:
            return "Unknown"

        if age < 13:
            return "Child"
        elif age < 18:
            return "Youth"
        elif age < 30:
            return "Young Adult"
        elif age < 50:
            return "Adult"
        elif age < 65:
            return "Middle Age"
        else:
            return "Senior"

    def has_complete_profile(self) -> bool:
        """Check if member has complete profile information."""
        required_fields = [self.first_name, self.last_name, self.phone, self.email]
        return all(field for field in required_fields)

    def get_missing_info(self) -> List[str]:
        """
        Get list of missing information fields.

        Returns:
            List of missing field names
        """
        missing = []

        if not self.phone:
            missing.append("phone")
        if not self.email:
            missing.append("email")
        if not self.date_of_birth:
            missing.append("date_of_birth")
        if not self.address:
            missing.append("address")
        if not self.emergency_contact_name:
            missing.append("emergency_contact_name")
        if not self.emergency_contact_phone:
            missing.append("emergency_contact_phone")

        return missing

    def __str__(self) -> str:
        """String representation of the member."""
        return f"Member(id={self.id}, name='{self.full_name}', status='{self.status.value}')"

    def __eq__(self, other) -> bool:
        """Check equality based on member ID."""
        if not isinstance(other, Member):
            return False
        if self.id is None or other.id is None:
            return False
        return self.id == other.id

    def __hash__(self) -> int:
        """Hash based on member ID."""
        return (
            hash(self.id)
            if self.id
            else hash((self.first_name, self.last_name, self.church_id))
        )
