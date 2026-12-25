from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
import jwt
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import AppError, ConflictError, NotFoundError, UnauthorizedError
from app.core.logging import get_logger
from app.core.permissions import RoleSlug
from app.core.security import create_access_token, hash_password, verify_password
from app.db.models import Role, User
from app.schemas.auth import (
    RegisterRequest,
    StaffCreateRequest,
    StaffUpdateRequest,
    TokenResponse,
    UserOut,
    UserSelfUpdate,
)
from app.settings import settings

logger = get_logger(__name__)


def _get_role_by_slug(db: Session, slug: str) -> Role:
    role = db.scalar(select(Role).where(Role.slug == slug))
    if role is None:
        raise AppError(f"System role '{slug}' is not seeded.", status_code=500, code="ROLE_NOT_SEEDED")
    return role


def register_citizen(db: Session, data: RegisterRequest) -> User:
    normalized_email = data.email.strip().lower()
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing is not None:
        raise ConflictError("An account with this email address already exists.")

    citizen_role = _get_role_by_slug(db, RoleSlug.CITIZEN.value)
    user = User(
        role_id=citizen_role.id,
        full_name=data.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(data.password),
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    logger.info("Citizen account registered: user_id=%s", user.id)
    return user


def authenticate_user(db: Session, email: str, password: str) -> TokenResponse:
    normalized_email = email.strip().lower()
    user = db.scalar(select(User).where(User.email == normalized_email))
    if user is None or not verify_password(password, user.password_hash):
        raise UnauthorizedError("Invalid email or password.")
    if not user.is_active:
        raise UnauthorizedError("This account has been deactivated.")

    token = create_access_token(subject=str(user.id), role=user.role.slug)
    return TokenResponse(
        access_token=token,
        expires_in_minutes=settings.access_token_expire_minutes,
        user=UserOut.model_validate(user),
    )


def create_password_reset_token(db: Session, email: str) -> str | None:
    """Generate a short-lived password reset token if user exists (never disclosed to caller)."""
    user = db.scalar(select(User).where(User.email == email.strip().lower()))
    if user is None or not user.is_active:
        return None
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user.id),
        "type": "password_reset",
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=15)).timestamp()),
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def reset_password_with_token(db: Session, token: str, new_password: str) -> None:
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
            options={"require": ["sub", "exp"]},
        )
        if payload.get("type") != "password_reset":
            raise UnauthorizedError("Invalid reset token.")
        user_id = uuid.UUID(str(payload["sub"]))
    except (jwt.InvalidTokenError, ValueError) as exc:
        raise UnauthorizedError("Invalid or expired password reset token.") from exc

    user = db.scalar(select(User).where(User.id == user_id))
    if user is None or not user.is_active:
        raise UnauthorizedError("Account is unavailable.")
    user.password_hash = hash_password(new_password)
    db.commit()


def update_self_profile(db: Session, user: User, data: UserSelfUpdate) -> User:
    if data.full_name is not None:
        user.full_name = data.full_name.strip()
    if data.new_password is not None:
        if not data.current_password or not verify_password(data.current_password, user.password_hash):
            raise UnauthorizedError("Current password is incorrect.")
        user.password_hash = hash_password(data.new_password)
    db.commit()
    db.refresh(user)
    return user


def create_staff_account(db: Session, data: StaffCreateRequest) -> User:
    if data.role_slug == RoleSlug.CITIZEN:
        raise AppError("Use public registration for citizen accounts.", status_code=400, code="INVALID_STAFF_ROLE")
    normalized_email = data.email.strip().lower()
    if db.scalar(select(User).where(User.email == normalized_email)) is not None:
        raise ConflictError("An account with this email address already exists.")
    role = _get_role_by_slug(db, data.role_slug.value)
    staff = User(
        role_id=role.id,
        full_name=data.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(data.password),
        is_active=True,
    )
    db.add(staff)
    db.commit()
    db.refresh(staff)
    logger.info("Staff account created: user_id=%s role=%s", staff.id, role.slug)
    return staff


def list_users(db: Session, role_slug: str | None = None) -> list[User]:
    stmt = select(User).order_by(User.created_at.desc())
    if role_slug:
        stmt = stmt.join(Role).where(Role.slug == role_slug)
    return list(db.scalars(stmt).all())


def update_staff_account(db: Session, target_user_id: uuid.UUID, data: StaffUpdateRequest) -> User:
    user = db.scalar(select(User).where(User.id == target_user_id))
    if user is None:
        raise NotFoundError("User not found.")
    if data.role_slug is not None:
        role = _get_role_by_slug(db, data.role_slug.value)
        user.role_id = role.id
    if data.is_active is not None:
        user.is_active = data.is_active
    db.commit()
    db.refresh(user)
    return user
