from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import patch

import pytest

from app.core.exceptions import AppError, NotFoundError
from app.settings import Settings
from app.storage.supabase_adapter import SupabaseStorageBackend


def test_production_settings_guardrails() -> None:
    with pytest.raises(ValueError, match="JWT_SECRET_KEY"):
        Settings(
            app_env="production",
            jwt_secret_key="dev-only-insecure-secret-change-in-production-32chars",
            database_url="postgresql+psycopg://produser:strongpass@db.example.com:5432/civicfix",
            storage_provider="local",
        )

    with pytest.raises(ValueError, match="DATABASE_URL"):
        Settings(
            app_env="production",
            jwt_secret_key="A" * 40,
            database_url="postgresql+psycopg://civicfix:civicfix_dev@localhost:5432/civicfix",
            storage_provider="local",
        )

    with pytest.raises(ValueError, match="SUPABASE_URL"):
        Settings(
            app_env="production",
            jwt_secret_key="A" * 40,
            database_url="postgresql+psycopg://produser:strongpass@db.example.com:5432/civicfix",
            storage_provider="supabase",
            supabase_url="",
            supabase_service_role_key="",
        )

    valid = Settings(
        app_env="production",
        jwt_secret_key="A" * 40,
        database_url="postgresql+psycopg://produser:strongpass@db.example.com:5432/civicfix",
        storage_provider="supabase",
        supabase_url="https://demo.supabase.co",
        supabase_service_role_key="service-role-secret",
    )
    assert valid.app_env == "production"


def test_supabase_storage_adapter_mocked_private_flow() -> None:
    with pytest.raises(AppError) as exc_info:
        SupabaseStorageBackend(url="", bucket="civicfix-private", service_role_key="")
    assert exc_info.value.code == "STORAGE_MISCONFIGURED"

    adapter = SupabaseStorageBackend(
        url="https://demo.supabase.co/",
        bucket="civicfix-private",
        service_role_key="secret-role-key",
    )

    with patch("app.storage.supabase_adapter.httpx.post") as mock_post:
        mock_post.return_value = SimpleNamespace(status_code=200)
        key = adapter.save_bytes("complaints/1/photo.png", b"png-bytes", "image/png")
        assert key == "complaints/1/photo.png"
        assert mock_post.call_args.args[0] == "https://demo.supabase.co/storage/v1/object/civicfix-private/complaints/1/photo.png"

    with patch("app.storage.supabase_adapter.httpx.get") as mock_get:
        mock_get.return_value = SimpleNamespace(status_code=200, content=b"png-bytes")
        data = adapter.read_bytes("complaints/1/photo.png")
        assert data == b"png-bytes"
        assert "/object/authenticated/civicfix-private/" in mock_get.call_args.args[0]

    with patch("app.storage.supabase_adapter.httpx.get") as mock_get_404:
        mock_get_404.return_value = SimpleNamespace(status_code=404, content=b"")
        with pytest.raises(NotFoundError):
            adapter.read_bytes("complaints/1/missing.png")

    with patch("app.storage.supabase_adapter.httpx.delete") as mock_del:
        mock_del.return_value = SimpleNamespace(status_code=200)
        adapter.delete("complaints/1/photo.png")
        assert mock_del.called
