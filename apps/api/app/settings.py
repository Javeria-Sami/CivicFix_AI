from __future__ import annotations

import os
from typing import Annotated, Any
from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env."""

    model_config = SettingsConfigDict(env_file="../../.env", extra="ignore")

    app_env: str = "development"
    log_level: str = "INFO"
    database_url: str = "postgresql+psycopg://civicfix:civicfix_dev@localhost:5432/civicfix"

    # Security
    jwt_secret_key: str = "dev-only-insecure-secret-change-in-production-32chars"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # CORS
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:5173"]

    # Storage
    storage_provider: str = "local"
    storage_local_dir: str = "./uploads"
    max_upload_mb: int = 5
    allowed_image_types: Annotated[list[str], NoDecode] = ["image/jpeg", "image/png", "image/webp"]
    supabase_url: str = ""
    supabase_storage_bucket: str = "civicfix-private"
    supabase_service_role_key: str = ""

    # AI (server-side only)
    ai_enabled: bool = False
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    gemini_embedding_model: str = "text-embedding-004"
    ai_request_timeout_seconds: int = 30
    ai_max_retries: int = 2
    ai_duplicate_similarity_threshold: float = 0.70
    ai_duplicate_search_radius_meters: int = 250

    @field_validator("cors_origins", "allowed_image_types", mode="before")
    @classmethod
    def _parse_comma_list(cls, value: Any) -> list[str]:
        if isinstance(value, str):
            stripped = value.strip()
            if not stripped:
                return []
            if stripped.startswith("["):
                import json
                return list(json.loads(stripped))
            return [item.strip() for item in stripped.split(",") if item.strip()]
        return list(value)

    @model_validator(mode="after")
    def _validate_production_secrets(self) -> "Settings":
        is_vercel = os.getenv("VERCEL") == "1" or os.getenv("VERCEL_ENV") in {"production", "preview"}
        if self.app_env.lower() == "production" or is_vercel:
            if not self.jwt_secret_key or "dev-only" in self.jwt_secret_key or len(self.jwt_secret_key) < 32:
                raise ValueError("Production/Vercel requires a strong JWT_SECRET_KEY (>= 32 characters).")

            db_url = (self.database_url or "").strip()
            db_url_lower = db_url.lower()
            if (
                not db_url
                or "civicfix_dev" in db_url_lower
                or "localhost" in db_url_lower
                or "127.0.0.1" in db_url_lower
                or db_url_lower.startswith("sqlite")
            ):
                raise ValueError("Production/Vercel requires a non-local PostgreSQL DATABASE_URL.")

            if self.storage_provider.lower() != "supabase":
                raise ValueError("Production/Vercel requires STORAGE_PROVIDER=supabase.")
            if (
                not self.supabase_url.strip()
                or not self.supabase_storage_bucket.strip()
                or not self.supabase_service_role_key.strip()
            ):
                raise ValueError(
                    "Production/Vercel with STORAGE_PROVIDER=supabase requires "
                    "SUPABASE_URL, SUPABASE_STORAGE_BUCKET, and SUPABASE_SERVICE_ROLE_KEY."
                )
        return self

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024

    @property
    def is_gemini_configured(self) -> bool:
        key = self.gemini_api_key.strip()
        return self.ai_enabled and bool(key) and key != "replace_me"


settings = Settings()
