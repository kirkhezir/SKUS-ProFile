"""
File storage service implementation.
Provides file upload, download, and management capabilities.
"""

import os
import logging
import hashlib
import mimetypes
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Optional, List, Dict, Any, BinaryIO
from datetime import datetime
from urllib.parse import urljoin

from ...config import get_settings

logger = logging.getLogger(__name__)


class FileInfo:
    """File information structure."""

    def __init__(
        self,
        filename: str,
        file_path: str,
        file_size: int,
        content_type: str,
        file_hash: str,
        upload_date: datetime,
        public_url: Optional[str] = None,
    ):
        self.filename = filename
        self.file_path = file_path
        self.file_size = file_size
        self.content_type = content_type
        self.file_hash = file_hash
        self.upload_date = upload_date
        self.public_url = public_url


class IFileStorageProvider(ABC):
    """Interface for file storage providers."""

    @abstractmethod
    async def upload_file(
        self,
        file_content: BinaryIO,
        filename: str,
        content_type: str,
        folder: Optional[str] = None,
    ) -> FileInfo:
        """Upload a file."""
        pass

    @abstractmethod
    async def download_file(self, file_path: str) -> Optional[bytes]:
        """Download a file."""
        pass

    @abstractmethod
    async def delete_file(self, file_path: str) -> bool:
        """Delete a file."""
        pass

    @abstractmethod
    async def file_exists(self, file_path: str) -> bool:
        """Check if file exists."""
        pass

    @abstractmethod
    async def get_file_info(self, file_path: str) -> Optional[FileInfo]:
        """Get file information."""
        pass

    @abstractmethod
    async def list_files(
        self, folder: Optional[str] = None, limit: int = 100
    ) -> List[FileInfo]:
        """List files in a folder."""
        pass


class LocalFileStorageProvider(IFileStorageProvider):
    """Local file system storage provider."""

    def __init__(self, base_path: str, base_url: str):
        self.base_path = Path(base_path)
        self.base_url = base_url
        self.base_path.mkdir(parents=True, exist_ok=True)

    def _get_file_hash(self, content: bytes) -> str:
        """Generate file hash."""
        return hashlib.sha256(content).hexdigest()

    def _generate_unique_filename(self, original_filename: str, folder: str) -> str:
        """Generate unique filename to avoid conflicts."""
        name, ext = os.path.splitext(original_filename)
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        return f"{name}_{timestamp}{ext}"

    def _get_full_path(self, file_path: str) -> Path:
        """Get full file system path."""
        return self.base_path / file_path

    def _get_public_url(self, file_path: str) -> str:
        """Get public URL for file."""
        return urljoin(self.base_url, file_path.replace("\\", "/"))

    async def upload_file(
        self,
        file_content: BinaryIO,
        filename: str,
        content_type: str,
        folder: Optional[str] = None,
    ) -> FileInfo:
        """Upload file to local storage."""
        try:
            # Read file content
            content = file_content.read()
            file_size = len(content)
            file_hash = self._get_file_hash(content)

            # Determine folder and filename
            folder = folder or "uploads"
            unique_filename = self._generate_unique_filename(filename, folder)
            relative_path = f"{folder}/{unique_filename}"

            # Create directory if it doesn't exist
            full_path = self._get_full_path(relative_path)
            full_path.parent.mkdir(parents=True, exist_ok=True)

            # Write file
            with open(full_path, "wb") as f:
                f.write(content)

            # Create file info
            file_info = FileInfo(
                filename=filename,
                file_path=relative_path,
                file_size=file_size,
                content_type=content_type,
                file_hash=file_hash,
                upload_date=datetime.utcnow(),
                public_url=self._get_public_url(relative_path),
            )

            logger.info(f"File uploaded: {relative_path}")
            return file_info

        except Exception as e:
            logger.error(f"Failed to upload file {filename}: {e}")
            raise

    async def download_file(self, file_path: str) -> Optional[bytes]:
        """Download file from local storage."""
        try:
            full_path = self._get_full_path(file_path)

            if not full_path.exists():
                return None

            with open(full_path, "rb") as f:
                return f.read()

        except Exception as e:
            logger.error(f"Failed to download file {file_path}: {e}")
            return None

    async def delete_file(self, file_path: str) -> bool:
        """Delete file from local storage."""
        try:
            full_path = self._get_full_path(file_path)

            if full_path.exists():
                full_path.unlink()
                logger.info(f"File deleted: {file_path}")
                return True

            return False

        except Exception as e:
            logger.error(f"Failed to delete file {file_path}: {e}")
            return False

    async def file_exists(self, file_path: str) -> bool:
        """Check if file exists."""
        full_path = self._get_full_path(file_path)
        return full_path.exists()

    async def get_file_info(self, file_path: str) -> Optional[FileInfo]:
        """Get file information."""
        try:
            full_path = self._get_full_path(file_path)

            if not full_path.exists():
                return None

            stat = full_path.stat()
            content_type, _ = mimetypes.guess_type(str(full_path))

            # Calculate file hash
            with open(full_path, "rb") as f:
                content = f.read()
                file_hash = self._get_file_hash(content)

            return FileInfo(
                filename=full_path.name,
                file_path=file_path,
                file_size=stat.st_size,
                content_type=content_type or "application/octet-stream",
                file_hash=file_hash,
                upload_date=datetime.fromtimestamp(stat.st_ctime),
                public_url=self._get_public_url(file_path),
            )

        except Exception as e:
            logger.error(f"Failed to get file info for {file_path}: {e}")
            return None

    async def list_files(
        self, folder: Optional[str] = None, limit: int = 100
    ) -> List[FileInfo]:
        """List files in folder."""
        try:
            folder_path = self.base_path / (folder or "")

            if not folder_path.exists():
                return []

            files = []
            count = 0

            for file_path in folder_path.rglob("*"):
                if file_path.is_file() and count < limit:
                    relative_path = str(file_path.relative_to(self.base_path))
                    file_info = await self.get_file_info(relative_path)
                    if file_info:
                        files.append(file_info)
                        count += 1

            return files

        except Exception as e:
            logger.error(f"Failed to list files in folder {folder}: {e}")
            return []


class MockFileStorageProvider(IFileStorageProvider):
    """Mock file storage provider for testing."""

    def __init__(self):
        self.files = {}

    async def upload_file(
        self,
        file_content: BinaryIO,
        filename: str,
        content_type: str,
        folder: Optional[str] = None,
    ) -> FileInfo:
        """Mock file upload."""
        content = file_content.read()
        file_hash = hashlib.sha256(content).hexdigest()
        file_path = f"{folder or 'uploads'}/{filename}"

        file_info = FileInfo(
            filename=filename,
            file_path=file_path,
            file_size=len(content),
            content_type=content_type,
            file_hash=file_hash,
            upload_date=datetime.utcnow(),
            public_url=f"http://localhost:8000/files/{file_path}",
        )

        self.files[file_path] = {"info": file_info, "content": content}

        return file_info

    async def download_file(self, file_path: str) -> Optional[bytes]:
        """Mock file download."""
        file_data = self.files.get(file_path)
        return file_data["content"] if file_data else None

    async def delete_file(self, file_path: str) -> bool:
        """Mock file deletion."""
        if file_path in self.files:
            del self.files[file_path]
            return True
        return False

    async def file_exists(self, file_path: str) -> bool:
        """Mock file existence check."""
        return file_path in self.files

    async def get_file_info(self, file_path: str) -> Optional[FileInfo]:
        """Mock get file info."""
        file_data = self.files.get(file_path)
        return file_data["info"] if file_data else None

    async def list_files(
        self, folder: Optional[str] = None, limit: int = 100
    ) -> List[FileInfo]:
        """Mock list files."""
        files = []
        count = 0

        for file_path, file_data in self.files.items():
            if folder is None or file_path.startswith(folder):
                files.append(file_data["info"])
                count += 1
                if count >= limit:
                    break

        return files


class FileStorageService:
    """
    File storage service.

    Provides high-level file management functionality.
    """

    def __init__(self, provider: IFileStorageProvider = None):
        self.settings = get_settings()
        self.provider = provider or self._create_provider()
        self.allowed_extensions = {
            "images": {".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"},
            "documents": {".pdf", ".doc", ".docx", ".txt", ".rtf"},
            "spreadsheets": {".xls", ".xlsx", ".csv"},
            "presentations": {".ppt", ".pptx"},
            "archives": {".zip", ".rar", ".7z", ".tar", ".gz"},
        }
        self.max_file_sizes = {
            "images": 5 * 1024 * 1024,  # 5MB
            "documents": 10 * 1024 * 1024,  # 10MB
            "default": 2 * 1024 * 1024,  # 2MB
        }

    def _create_provider(self) -> IFileStorageProvider:
        """Create file storage provider based on configuration."""
        if self.settings.file_storage_provider == "local":
            return LocalFileStorageProvider(
                base_path=self.settings.file_storage_path,
                base_url=self.settings.file_storage_base_url,
            )
        elif self.settings.file_storage_provider == "mock":
            return MockFileStorageProvider()
        else:
            raise ValueError(
                f"Unknown file storage provider: {self.settings.file_storage_provider}"
            )

    def _get_file_category(self, filename: str) -> str:
        """Determine file category based on extension."""
        ext = Path(filename).suffix.lower()

        for category, extensions in self.allowed_extensions.items():
            if ext in extensions:
                return category

        return "other"

    def _validate_file(self, filename: str, file_size: int, category: str) -> None:
        """Validate file upload."""
        # Check file extension
        ext = Path(filename).suffix.lower()
        if category != "other":
            allowed = self.allowed_extensions.get(category, set())
            if ext not in allowed:
                raise ValueError(
                    f"File extension {ext} not allowed for category {category}"
                )

        # Check file size
        max_size = self.max_file_sizes.get(category, self.max_file_sizes["default"])
        if file_size > max_size:
            raise ValueError(f"File size {file_size} exceeds maximum {max_size} bytes")

    async def upload_member_profile_image(
        self, file_content: BinaryIO, filename: str, member_id: int, content_type: str
    ) -> FileInfo:
        """Upload member profile image."""
        # Validate file
        file_content.seek(0, 2)  # Seek to end
        file_size = file_content.tell()
        file_content.seek(0)  # Reset to beginning

        self._validate_file(filename, file_size, "images")

        # Upload to member profiles folder
        folder = f"member_profiles/{member_id}"
        return await self.provider.upload_file(
            file_content=file_content,
            filename=filename,
            content_type=content_type,
            folder=folder,
        )

    async def upload_document(
        self,
        file_content: BinaryIO,
        filename: str,
        church_id: int,
        content_type: str,
        document_type: str = "general",
    ) -> FileInfo:
        """Upload church document."""
        # Validate file
        file_content.seek(0, 2)
        file_size = file_content.tell()
        file_content.seek(0)

        category = self._get_file_category(filename)
        self._validate_file(filename, file_size, category)

        # Upload to church documents folder
        folder = f"church_documents/{church_id}/{document_type}"
        return await self.provider.upload_file(
            file_content=file_content,
            filename=filename,
            content_type=content_type,
            folder=folder,
        )

    async def upload_event_attachment(
        self, file_content: BinaryIO, filename: str, event_id: int, content_type: str
    ) -> FileInfo:
        """Upload event attachment."""
        # Validate file
        file_content.seek(0, 2)
        file_size = file_content.tell()
        file_content.seek(0)

        category = self._get_file_category(filename)
        self._validate_file(filename, file_size, category)

        # Upload to event attachments folder
        folder = f"event_attachments/{event_id}"
        return await self.provider.upload_file(
            file_content=file_content,
            filename=filename,
            content_type=content_type,
            folder=folder,
        )

    async def get_file(self, file_path: str) -> Optional[bytes]:
        """Get file content."""
        return await self.provider.download_file(file_path)

    async def delete_file(self, file_path: str) -> bool:
        """Delete file."""
        return await self.provider.delete_file(file_path)

    async def get_file_info(self, file_path: str) -> Optional[FileInfo]:
        """Get file information."""
        return await self.provider.get_file_info(file_path)

    async def list_member_files(self, member_id: int) -> List[FileInfo]:
        """List files for a specific member."""
        folder = f"member_profiles/{member_id}"
        return await self.provider.list_files(folder)

    async def list_church_documents(
        self, church_id: int, document_type: Optional[str] = None
    ) -> List[FileInfo]:
        """List documents for a specific church."""
        if document_type:
            folder = f"church_documents/{church_id}/{document_type}"
        else:
            folder = f"church_documents/{church_id}"
        return await self.provider.list_files(folder)

    async def list_event_attachments(self, event_id: int) -> List[FileInfo]:
        """List attachments for a specific event."""
        folder = f"event_attachments/{event_id}"
        return await self.provider.list_files(folder)

    async def cleanup_orphaned_files(self) -> int:
        """Clean up orphaned files (files not referenced in database)."""
        # This would need to be implemented with database queries
        # to find files that are no longer referenced
        # Placeholder for now
        logger.info("File cleanup not yet implemented")
        return 0
