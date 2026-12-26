from __future__ import annotations

import httpx
from app.core.exceptions import AppError, NotFoundError
from app.storage.base import StorageBackend


class SupabaseStorageBackend(StorageBackend):
    """Private Supabase Storage REST adapter (requires service role key in production)."""

    def __init__(self, url: str, bucket: str, service_role_key: str) -> None:
        if not url or not bucket or not service_role_key:
            raise AppError(
                "Supabase storage credentials are not configured.",
                status_code=500,
                code="STORAGE_MISCONFIGURED",
            )
        self.base_url = url.rstrip("/")
        self.bucket = bucket
        key = service_role_key.strip()
        if key.startswith("sb_secret_"):
            # Supabase secret keys are not JWTs; sending them as Bearer tokens causes 401 errors.
            self.headers = {
                "apikey": key,
            }
        else:
            self.headers = {
                "Authorization": f"Bearer {key}",
                "apikey": key,
            }

    def save_bytes(self, key: str, data: bytes, content_type: str) -> str:
        endpoint = f"{self.base_url}/storage/v1/object/{self.bucket}/{key}"
        resp = httpx.post(
            endpoint,
            content=data,
            headers={**self.headers, "Content-Type": content_type},
            timeout=15.0,
        )
        if resp.status_code not in (200, 201):
            raise AppError("Failed to upload image to object storage.", status_code=502, code="STORAGE_UPLOAD_ERROR")
        return key

    def read_bytes(self, key: str) -> bytes:
        endpoint = f"{self.base_url}/storage/v1/object/authenticated/{self.bucket}/{key}"
        resp = httpx.get(endpoint, headers=self.headers, timeout=15.0)
        if resp.status_code == 404:
            raise NotFoundError("Stored image file was not found.")
        if resp.status_code != 200:
            raise AppError("Failed to retrieve image from object storage.", status_code=502, code="STORAGE_READ_ERROR")
        return resp.content

    def delete(self, key: str) -> None:
        endpoint = f"{self.base_url}/storage/v1/object/{self.bucket}/{key}"
        httpx.delete(endpoint, headers=self.headers, timeout=10.0)
