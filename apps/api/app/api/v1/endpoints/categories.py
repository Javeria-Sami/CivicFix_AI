from __future__ import annotations

import uuid
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.permissions import RoleSlug
from app.db.models import User
from app.db.session import get_db
from app.dependencies import require_roles
from app.schemas.category import CategoryCreate, CategoryOut, CategoryUpdate
from app.services import category_service

router = APIRouter(prefix="/categories", tags=["categories"])


@router.get("", response_model=list[CategoryOut])
def list_categories(
    include_inactive: bool = Query(default=False),
    db: Session = Depends(get_db),
) -> list[CategoryOut]:
    cats = category_service.list_categories(db, include_inactive=include_inactive)
    return [CategoryOut.model_validate(c) for c in cats]


@router.get("/{category_id}", response_model=CategoryOut)
def get_category(category_id: uuid.UUID, db: Session = Depends(get_db)) -> CategoryOut:
    return CategoryOut.model_validate(category_service.get_category(db, category_id))


@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    _: User = Depends(require_roles(RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> CategoryOut:
    return CategoryOut.model_validate(category_service.create_category(db, payload))


@router.patch("/{category_id}", response_model=CategoryOut)
def update_category(
    category_id: uuid.UUID,
    payload: CategoryUpdate,
    _: User = Depends(require_roles(RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> CategoryOut:
    return CategoryOut.model_validate(category_service.update_category(db, category_id, payload))
