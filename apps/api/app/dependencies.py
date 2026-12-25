from __future__ import annotations

import uuid
from typing import Callable
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import UnauthorizedError
from app.core.permissions import RoleSlug, check_role
from app.core.security import decode_access_token
from app.db.models import User
from app.db.session import get_db

_bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Authenticate Bearer JWT and return active User ORM instance."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedError("Missing or invalid Bearer authentication token.")

    payload = decode_access_token(credentials.credentials)
    try:
        user_id = uuid.UUID(str(payload["sub"]))
    except (ValueError, KeyError) as exc:
        raise UnauthorizedError("Invalid token subject.") from exc

    user = db.scalar(select(User).where(User.id == user_id))
    if user is None or not user.is_active:
        raise UnauthorizedError("User account is inactive or no longer exists.")
    return user


def require_roles(*allowed_roles: RoleSlug) -> Callable[[User], User]:
    """Dependency factory enforcing server-side RBAC."""
    allowed_set = set(allowed_roles)

    def _dependency(current_user: User = Depends(get_current_user)) -> User:
        check_role(current_user.role.slug, allowed_set)
        return current_user

    return _dependency
