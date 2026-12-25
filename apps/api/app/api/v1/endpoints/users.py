from __future__ import annotations

import uuid
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.permissions import RoleSlug
from app.db.models import User
from app.db.session import get_db
from app.dependencies import get_current_user, require_roles
from app.schemas.auth import StaffCreateRequest, StaffUpdateRequest, UserOut, UserSelfUpdate
from app.services import auth_service

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserOut)
def read_profile(current_user: User = Depends(get_current_user)) -> UserOut:
    return UserOut.model_validate(current_user)


@router.patch("/me", response_model=UserOut)
def update_profile(
    payload: UserSelfUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserOut:
    updated = auth_service.update_self_profile(db, current_user, payload)
    return UserOut.model_validate(updated)


@router.get("", response_model=list[UserOut])
def list_users(
    role: RoleSlug | None = Query(default=None),
    _: User = Depends(require_roles(RoleSlug.AUTHORITY_ADMIN, RoleSlug.COMPLAINT_OFFICER)),
    db: Session = Depends(get_db),
) -> list[UserOut]:
    users = auth_service.list_users(db, role_slug=role.value if role else None)
    return [UserOut.model_validate(u) for u in users]


@router.post("/staff", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_staff(
    payload: StaffCreateRequest,
    _: User = Depends(require_roles(RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> UserOut:
    staff = auth_service.create_staff_account(db, payload)
    return UserOut.model_validate(staff)


@router.patch("/{user_id}", response_model=UserOut)
def update_staff(
    user_id: uuid.UUID,
    payload: StaffUpdateRequest,
    _: User = Depends(require_roles(RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> UserOut:
    updated = auth_service.update_staff_account(db, user_id, payload)
    return UserOut.model_validate(updated)
