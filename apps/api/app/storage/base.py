from __future__ import annotations

import hashlib
import io
import uuid
from pathlib import Path
from typing import Protocol
from PIL import Image, UnidentifiedImageError

from app.core.exceptions import AppError, UnsupportedMediaError
from app.settings import settings

ALLOWED_PIL_FORMATS = {
    "JPEG": ("image/jpeg", ".jpg"),
    "PNG": ("image/png", ".png"),
    "WEBP": ("image/webp", ".webp"),
}


class StorageBackend(Protocol):
    """Abstract storage contract for private complaint and resolution images."""

    def save_bytes(self, key: str, data: bytes, content_type: str) -> str: ...
    def read_bytes(self, key: str) -> bytes: ...
    def delete(self, key: str) -> None: ...


def validate_and_inspect_image(data: bytes, max_bytes: int | None = None) -> tuple[str, str, str]:
    """Validate image size and actual binary format using Pillow.

    Returns: (detected_mime, safe_extension, sha256_hex)
    """
    limit = max_bytes or settings.max_upload_bytes
    if not data:
        raise AppError("Uploaded file is empty.", status_code=400, code="EMPTY_FILE")
    if len(data) > limit:
        raise AppError(
            f"Image exceeds maximum allowed size of {settings.max_upload_mb} MB.",
            status_code=413,
            code="FILE_TOO_LARGE",
        )

    try:
        with Image.open(io.BytesIO(data)) as img:
            img.verify()
        with Image.open(io.BytesIO(data)) as img:
            fmt = (img.format or "").upper()
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise UnsupportedMediaError("Uploaded file is not a valid supported image (JPEG, PNG, or WebP).") from exc

    if fmt not in ALLOWED_PIL_FORMATS:
        raise UnsupportedMediaError(f"Unsupported image format '{fmt}'. Allowed: JPEG, PNG, WebP.")

    mime, ext = ALLOWED_PIL_FORMATS[fmt]
    if mime not in settings.allowed_image_types:
        raise UnsupportedMediaError(f"Image type '{mime}' is disabled by server configuration.")

    digest = hashlib.sha256(data).hexdigest()
    return mime, ext, digest


def build_storage_key(prefix: str, entity_id: uuid.UUID, ext: str) -> str:
    """Generate a non-enumerable, traversal-safe object storage key."""
    safe_prefix = Path(prefix).name
    return f"{safe_prefix}/{entity_id}/{uuid.uuid4().hex}{ext}"
