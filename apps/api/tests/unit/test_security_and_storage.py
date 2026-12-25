from __future__ import annotations

from datetime import timedelta
import pytest

from app.core.exceptions import AppError, UnauthorizedError, UnsupportedMediaError
from app.core.security import create_access_token, decode_access_token, hash_password, verify_password
from app.settings import Settings
from app.storage.base import validate_and_inspect_image
from tests.conftest import make_png_bytes


def test_argon2_password_hashing():
    hashed = hash_password("MySecurePass99!")
    assert hashed != "MySecurePass99!"
    assert verify_password("MySecurePass99!", hashed) is True
    assert verify_password("WrongPass", hashed) is False


def test_jwt_lifecycle_and_expiry():
    token = create_access_token("user-123", "citizen", expires_delta=timedelta(minutes=5))
    payload = decode_access_token(token)
    assert payload["sub"] == "user-123"
    assert payload["role"] == "citizen"

    expired = create_access_token("user-123", "citizen", expires_delta=timedelta(seconds=-10))
    with pytest.raises(UnauthorizedError):
        decode_access_token(expired)

    with pytest.raises(UnauthorizedError):
        decode_access_token("not.a.valid.jwt")


def test_settings_cors_comma_parsing(monkeypatch):
    cfg = Settings(cors_origins="http://localhost:5173, https://civicfix.vercel.app")
    assert cfg.cors_origins == ["http://localhost:5173", "https://civicfix.vercel.app"]

    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    env_cfg = Settings()
    assert env_cfg.cors_origins == ["http://localhost:5173", "http://127.0.0.1:5173"]


def test_image_validation_magic_bytes_and_size():
    png = make_png_bytes()
    mime, ext, sha = validate_and_inspect_image(png)
    assert mime == "image/png"
    assert ext == ".png"
    assert len(sha) == 64

    # Executable/text disguised as image must be rejected
    with pytest.raises(UnsupportedMediaError):
        validate_and_inspect_image(b"MZ\x90\x00This is not an image")

    # Oversized file must be rejected
    with pytest.raises(AppError) as exc_info:
        validate_and_inspect_image(png, max_bytes=10)
    assert exc_info.value.status_code == 413
