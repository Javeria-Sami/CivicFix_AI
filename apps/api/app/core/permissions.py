from __future__ import annotations

from enum import StrEnum
from typing import Callable
from fastapi import Depends

from app.core.exceptions import ForbiddenError


class RoleSlug(StrEnum):
    CITIZEN = "citizen"
    FIELD_STAFF = "field_staff"
    COMPLAINT_OFFICER = "complaint_officer"
    AUTHORITY_ADMIN = "authority_admin"


AUTHORITY_ROLES = {
    RoleSlug.FIELD_STAFF,
    RoleSlug.COMPLAINT_OFFICER,
    RoleSlug.AUTHORITY_ADMIN,
}

TRIAGE_ROLES = {
    RoleSlug.COMPLAINT_OFFICER,
    RoleSlug.AUTHORITY_ADMIN,
}


def check_role(user_role_slug: str, allowed_roles: set[RoleSlug]) -> None:
    """Raise ForbiddenError if the user's role is not in allowed_roles."""
    if user_role_slug not in {r.value for r in allowed_roles}:
        raise ForbiddenError("You do not have permission to perform this action.")
