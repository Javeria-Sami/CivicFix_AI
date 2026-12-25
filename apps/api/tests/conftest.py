from __future__ import annotations

import io
import os
os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")

from collections.abc import Generator
import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.permissions import RoleSlug
from app.core.security import create_access_token, hash_password
from app.db.base import Base
import app.db.models  # noqa: F401
from app.db.models import Role, User
from app.db.seed import seed_reference_data
from app.db.session import get_db
from app.main import app
from app.settings import settings


@pytest.fixture()
def db_session(tmp_path, monkeypatch) -> Generator[Session, None, None]:
    """Isolated in-memory SQLite session for unit and API tests (NOT PostgreSQL/PostGIS)."""
    monkeypatch.setattr(settings, "storage_provider", "local")
    monkeypatch.setattr(settings, "storage_local_dir", str(tmp_path / "uploads"))

    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )
    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    db = TestingSessionLocal()
    seed_reference_data(db)
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db_session: Session, monkeypatch) -> Generator[TestClient, None, None]:
    def _override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db
    monkeypatch.setattr("app.main.check_db_health", lambda: (True, "connected"))
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def create_test_user(db: Session, email: str, role_slug: RoleSlug, full_name: str = "Test User", is_active: bool = True) -> tuple[User, str]:
    role = db.query(Role).filter(Role.slug == role_slug.value).one()
    user = User(
        role_id=role.id,
        full_name=full_name,
        email=email,
        password_hash=hash_password("StrongPass123!"),
        is_active=is_active,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(subject=str(user.id), role=role.slug)
    return user, token


def make_png_bytes(width: int = 16, height: int = 16) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (width, height), color=(22, 132, 91)).save(buf, format="PNG")
    return buf.getvalue()
