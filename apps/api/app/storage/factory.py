from __future__ import annotations

from app.settings import settings
from app.storage.base import StorageBackend
from app.storage.local import LocalStorageBackend
from app.storage.supabase_adapter import SupabaseStorageBackend


def get_storage_backend() -> StorageBackend:
    """Instantiate configured storage backend."""
    if settings.storage_provider.lower() == "supabase":
        return SupabaseStorageBackend(
            url=settings.supabase_url,
            bucket=settings.supabase_storage_bucket,
            service_role_key=settings.supabase_service_role_key,
        )
    return LocalStorageBackend(settings.storage_local_dir)
