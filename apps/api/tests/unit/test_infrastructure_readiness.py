from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import patch

import pytest

from app.core.exceptions import AppError, NotFoundError
from app.settings import Settings
from app.storage.supabase_adapter import SupabaseStorageBackend


def test_production_settings_guardrails(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.delenv("VERCEL_ENV", raising=False)

    with pytest.raises(ValueError, match="JWT_SECRET_KEY"):
        Settings(
            app_env="production",
            jwt_secret_key="dev-only-insecure-secret-change-in-production-32chars",
            database_url="postgresql+psycopg://produser:strongpass@db.example.com:5432/civicfix",
            storage_provider="supabase",
            supabase_url="https://demo.supabase.co",
            supabase_storage_bucket="civicfix-private",
            supabase_service_role_key="service-role-secret",
        )

    for bad_db_url in (
        "",
        "postgresql+psycopg://civicfix:civicfix_dev@localhost:5432/civicfix",
        "postgresql+psycopg://produser:strongpass@localhost:5432/civicfix",
        "postgresql+psycopg://produser:strongpass@127.0.0.1:5432/civicfix",
        "sqlite+pysqlite:///./civicfix.db",
    ):
        with pytest.raises(ValueError, match="DATABASE_URL"):
            Settings(
                app_env="production",
                jwt_secret_key="A" * 40,
                database_url=bad_db_url,
                storage_provider="supabase",
                supabase_url="https://demo.supabase.co",
                supabase_storage_bucket="civicfix-private",
                supabase_service_role_key="service-role-secret",
            )

    with pytest.raises(ValueError, match="STORAGE_PROVIDER=supabase"):
        Settings(
            app_env="production",
            jwt_secret_key="A" * 40,
            database_url="postgresql+psycopg://produser:strongpass@db.example.com:5432/civicfix",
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

    # Vercel runtime must enforce strict guardrails even if APP_ENV is unset (defaults to development)
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("VERCEL_ENV", "preview")
    with pytest.raises(ValueError, match="JWT_SECRET_KEY"):
        Settings()

    valid_vercel = Settings(
        jwt_secret_key="A" * 40,
        database_url="postgresql+psycopg://produser:strongpass@db.example.com:6543/postgres",
        storage_provider="supabase",
        supabase_url="https://demo.supabase.co",
        supabase_storage_bucket="civicfix-private-preview",
        supabase_service_role_key="service-role-secret",
    )
    assert valid_vercel.storage_provider == "supabase"
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.delenv("VERCEL_ENV", raising=False)

    # Local development defaults remain preserved
    local_dev = Settings()
    assert local_dev.app_env == "development"
    assert local_dev.storage_provider == "local"

    valid = Settings(
        app_env="production",
        jwt_secret_key="A" * 40,
        database_url="postgresql+psycopg://produser:strongpass@db.example.com:5432/civicfix",
        storage_provider="supabase",
        supabase_url="https://demo.supabase.co",
        supabase_storage_bucket="civicfix-private",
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

    secret_adapter = SupabaseStorageBackend(
        url="https://demo.supabase.co",
        bucket="civicfix-private-preview",
        service_role_key="sb_secret_example_key_value",
    )
    assert secret_adapter.headers == {"apikey": "sb_secret_example_key_value"}
    assert "Authorization" not in secret_adapter.headers

    with patch("app.storage.supabase_adapter.httpx.delete") as mock_del:
        mock_del.return_value = SimpleNamespace(status_code=200)
        adapter.delete("complaints/1/photo.png")
        assert mock_del.called
