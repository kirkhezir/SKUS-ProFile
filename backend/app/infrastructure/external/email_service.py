"""
Email service implementation.
Provides email sending capabilities for the application.
"""

import logging
import smtplib
from abc import ABC, abstractmethod
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional, Dict, Any
from datetime import datetime

from ...domain.services.business_services import IEmailService
from ...config import get_settings

logger = logging.getLogger(__name__)


class EmailTemplate:
    """Email template structure."""

    def __init__(self, subject: str, html_body: str, text_body: Optional[str] = None):
        self.subject = subject
        self.html_body = html_body
        self.text_body = text_body or self._html_to_text(html_body)

    def _html_to_text(self, html: str) -> str:
        """Convert HTML to plain text (simple implementation)."""
        # This is a simple implementation - in production, use a proper HTML parser
        import re

        text = re.sub("<[^<]+?>", "", html)
        return text.strip()


class EmailMessage:
    """Email message structure."""

    def __init__(
        self,
        to_addresses: List[str],
        subject: str,
        html_body: str,
        text_body: Optional[str] = None,
        from_address: Optional[str] = None,
        cc_addresses: Optional[List[str]] = None,
        bcc_addresses: Optional[List[str]] = None,
        reply_to: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
    ):
        self.to_addresses = to_addresses
        self.subject = subject
        self.html_body = html_body
        self.text_body = text_body
        self.from_address = from_address
        self.cc_addresses = cc_addresses or []
        self.bcc_addresses = bcc_addresses or []
        self.reply_to = reply_to
        self.attachments = attachments or []


class IEmailProvider(ABC):
    """Interface for email providers."""

    @abstractmethod
    async def send_email(self, message: EmailMessage) -> bool:
        """Send an email message."""
        pass

    @abstractmethod
    async def send_bulk_email(self, messages: List[EmailMessage]) -> List[bool]:
        """Send multiple email messages."""
        pass


class SMTPEmailProvider(IEmailProvider):
    """SMTP email provider implementation."""

    def __init__(self):
        self.settings = get_settings()

    async def send_email(self, message: EmailMessage) -> bool:
        """Send an email via SMTP."""
        try:
            # Create message
            msg = MIMEMultipart("alternative")
            msg["Subject"] = message.subject
            msg["From"] = message.from_address or self.settings.smtp_from_email
            msg["To"] = ", ".join(message.to_addresses)

            if message.cc_addresses:
                msg["Cc"] = ", ".join(message.cc_addresses)

            if message.reply_to:
                msg["Reply-To"] = message.reply_to

            # Add text and HTML parts
            if message.text_body:
                text_part = MIMEText(message.text_body, "plain")
                msg.attach(text_part)

            html_part = MIMEText(message.html_body, "html")
            msg.attach(html_part)

            # Connect to SMTP server and send
            with smtplib.SMTP(
                self.settings.smtp_host, self.settings.smtp_port
            ) as server:
                if self.settings.smtp_use_tls:
                    server.starttls()

                if self.settings.smtp_username and self.settings.smtp_password:
                    server.login(
                        self.settings.smtp_username, self.settings.smtp_password
                    )

                all_recipients = (
                    message.to_addresses + message.cc_addresses + message.bcc_addresses
                )

                server.send_message(msg, to_addrs=all_recipients)

            logger.info(f"Email sent successfully to {message.to_addresses}")
            return True

        except Exception as e:
            logger.error(f"Failed to send email: {e}")
            return False

    async def send_bulk_email(self, messages: List[EmailMessage]) -> List[bool]:
        """Send multiple emails."""
        results = []
        for message in messages:
            result = await self.send_email(message)
            results.append(result)
        return results


class MockEmailProvider(IEmailProvider):
    """Mock email provider for testing."""

    def __init__(self):
        self.sent_emails = []

    async def send_email(self, message: EmailMessage) -> bool:
        """Mock email sending."""
        self.sent_emails.append(
            {
                "to": message.to_addresses,
                "subject": message.subject,
                "body": message.html_body,
                "sent_at": datetime.utcnow(),
            }
        )
        logger.info(f"Mock email sent to {message.to_addresses}: {message.subject}")
        return True

    async def send_bulk_email(self, messages: List[EmailMessage]) -> List[bool]:
        """Mock bulk email sending."""
        results = []
        for message in messages:
            result = await self.send_email(message)
            results.append(result)
        return results


class EmailService(IEmailService):
    """
    Email service implementation.

    Provides high-level email functionality for the application.
    """

    def __init__(self, provider: IEmailProvider = None):
        self.settings = get_settings()
        self.provider = provider or self._create_provider()
        self.templates = self._load_templates()

    def _create_provider(self) -> IEmailProvider:
        """Create email provider based on configuration."""
        if self.settings.email_provider == "smtp":
            return SMTPEmailProvider()
        elif self.settings.email_provider == "mock":
            return MockEmailProvider()
        else:
            raise ValueError(f"Unknown email provider: {self.settings.email_provider}")

    def _load_templates(self) -> Dict[str, EmailTemplate]:
        """Load email templates."""
        return {
            "welcome": EmailTemplate(
                subject="Welcome to {church_name}!",
                html_body="""
                <html>
                <body>
                    <h2>Welcome to {church_name}!</h2>
                    <p>Dear {member_name},</p>
                    <p>We're excited to welcome you as a new member of our church family!</p>
                    <p>Your membership details:</p>
                    <ul>
                        <li>Member ID: {member_id}</li>
                        <li>Membership Date: {membership_date}</li>
                        <li>Church: {church_name}</li>
                    </ul>
                    <p>We look forward to seeing you soon!</p>
                    <p>Blessings,<br>{church_name} Team</p>
                </body>
                </html>
                """,
            ),
            "password_reset": EmailTemplate(
                subject="Password Reset Request",
                html_body="""
                <html>
                <body>
                    <h2>Password Reset Request</h2>
                    <p>Dear {user_name},</p>
                    <p>You have requested to reset your password. Click the link below to reset it:</p>
                    <p><a href="{reset_link}">Reset Password</a></p>
                    <p>This link will expire in {expiry_hours} hours.</p>
                    <p>If you didn't request this, please ignore this email.</p>
                    <p>Best regards,<br>MemberHub Team</p>
                </body>
                </html>
                """,
            ),
            "event_reminder": EmailTemplate(
                subject="Reminder: {event_title}",
                html_body="""
                <html>
                <body>
                    <h2>Event Reminder</h2>
                    <p>Dear {member_name},</p>
                    <p>This is a reminder about the upcoming event:</p>
                    <h3>{event_title}</h3>
                    <p><strong>Date:</strong> {event_date}</p>
                    <p><strong>Location:</strong> {event_location}</p>
                    <p><strong>Description:</strong></p>
                    <p>{event_description}</p>
                    <p>We look forward to seeing you there!</p>
                    <p>Blessings,<br>{church_name} Team</p>
                </body>
                </html>
                """,
            ),
            "event_cancellation": EmailTemplate(
                subject="Event Cancelled: {event_title}",
                html_body="""
                <html>
                <body>
                    <h2>Event Cancellation Notice</h2>
                    <p>Dear {member_name},</p>
                    <p>We regret to inform you that the following event has been cancelled:</p>
                    <h3>{event_title}</h3>
                    <p><strong>Originally scheduled for:</strong> {event_date}</p>
                    <p><strong>Reason:</strong> {cancellation_reason}</p>
                    <p>We apologize for any inconvenience this may cause.</p>
                    <p>Blessings,<br>{church_name} Team</p>
                </body>
                </html>
                """,
            ),
        }

    async def send_welcome_email(
        self,
        to_email: str,
        member_name: str,
        member_id: int,
        church_name: str,
        membership_date: datetime,
    ) -> bool:
        """Send welcome email to new member."""
        template = self.templates["welcome"]

        subject = template.subject.format(church_name=church_name)
        html_body = template.html_body.format(
            member_name=member_name,
            member_id=member_id,
            church_name=church_name,
            membership_date=membership_date.strftime("%B %d, %Y"),
        )

        message = EmailMessage(
            to_addresses=[to_email], subject=subject, html_body=html_body
        )

        return await self.provider.send_email(message)

    async def send_password_reset_email(
        self, to_email: str, user_name: str, reset_link: str, expiry_hours: int = 24
    ) -> bool:
        """Send password reset email."""
        template = self.templates["password_reset"]

        html_body = template.html_body.format(
            user_name=user_name, reset_link=reset_link, expiry_hours=expiry_hours
        )

        message = EmailMessage(
            to_addresses=[to_email], subject=template.subject, html_body=html_body
        )

        return await self.provider.send_email(message)

    async def send_event_reminder(
        self,
        to_email: str,
        member_name: str,
        event_title: str,
        event_date: datetime,
        event_location: str,
        event_description: str,
        church_name: str,
    ) -> bool:
        """Send event reminder email."""
        template = self.templates["event_reminder"]

        subject = template.subject.format(event_title=event_title)
        html_body = template.html_body.format(
            member_name=member_name,
            event_title=event_title,
            event_date=event_date.strftime("%B %d, %Y at %I:%M %p"),
            event_location=event_location,
            event_description=event_description,
            church_name=church_name,
        )

        message = EmailMessage(
            to_addresses=[to_email], subject=subject, html_body=html_body
        )

        return await self.provider.send_email(message)

    async def send_event_cancellation_email(
        self,
        to_email: str,
        member_name: str,
        event_title: str,
        event_date: datetime,
        cancellation_reason: str,
        church_name: str,
    ) -> bool:
        """Send event cancellation email."""
        template = self.templates["event_cancellation"]

        subject = template.subject.format(event_title=event_title)
        html_body = template.html_body.format(
            member_name=member_name,
            event_title=event_title,
            event_date=event_date.strftime("%B %d, %Y at %I:%M %p"),
            cancellation_reason=cancellation_reason,
            church_name=church_name,
        )

        message = EmailMessage(
            to_addresses=[to_email], subject=subject, html_body=html_body
        )

        return await self.provider.send_email(message)

    async def send_custom_email(
        self,
        to_addresses: List[str],
        subject: str,
        html_body: str,
        text_body: Optional[str] = None,
    ) -> bool:
        """Send custom email."""
        message = EmailMessage(
            to_addresses=to_addresses,
            subject=subject,
            html_body=html_body,
            text_body=text_body,
        )

        return await self.provider.send_email(message)

    async def send_bulk_email(
        self,
        recipients: List[Dict[str, Any]],
        template_name: str,
        template_data: Dict[str, Any],
    ) -> List[bool]:
        """Send bulk email using template."""
        if template_name not in self.templates:
            raise ValueError(f"Unknown template: {template_name}")

        template = self.templates[template_name]
        messages = []

        for recipient in recipients:
            # Merge template data with recipient-specific data
            data = {**template_data, **recipient}

            subject = template.subject.format(**data)
            html_body = template.html_body.format(**data)

            message = EmailMessage(
                to_addresses=[recipient["email"]], subject=subject, html_body=html_body
            )
            messages.append(message)

        return await self.provider.send_bulk_email(messages)
