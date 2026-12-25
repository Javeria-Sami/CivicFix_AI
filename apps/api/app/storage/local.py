from __future__ import annotations

from pathlib import Path
from app.core.exceptions import NotFoundError
from app.storage.base import StorageBackend


class LocalStorageBackend(StorageBackend):
    """Local private filesystem storage adapter for development & testing."""

    def __init__(self, base_dir: str) -> None:
        self.base_path = Path(base_dir).resolve()
        self.base_path.mkdir(parents=True, exist_ok=True)

    def _resolve_safe(self, key: str) -> Path:
        target = (self.base_path / key).resolve()
        if not str(target).startswith(str(self.base_path)):
            raise ValueError("Invalid storage key path traversal attempt.")
        return target

    def save_bytes(self, key: str, data: bytes, content_type: str) -> str:
        target = self._resolve_safe(key)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        return key

    def read_bytes(self, key: str) -> bytes:
        target = self._resolve_safe(key)
        if not target.is_file():
            raise NotFoundError("Stored image file was not found.")
        return target.read_bytes()

    def delete(self, key: str) -> None:
        target = self._resolve_safe(key)
        if target.is_file():
            target.unlink()
