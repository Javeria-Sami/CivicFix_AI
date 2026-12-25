from __future__ import annotations

import uuid
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.db.models import ComplaintCategory
from app.schemas.category import CategoryCreate, CategoryUpdate


def list_categories(db: Session, include_inactive: bool = False) -> list[ComplaintCategory]:
    stmt = select(ComplaintCategory).order_by(ComplaintCategory.name.asc())
    if not include_inactive:
        stmt = stmt.where(ComplaintCategory.is_active.is_(True))
    return list(db.scalars(stmt).all())


def get_category(db: Session, category_id: uuid.UUID) -> ComplaintCategory:
    category = db.scalar(select(ComplaintCategory).where(ComplaintCategory.id == category_id))
    if category is None:
        raise NotFoundError("Complaint category not found.")
    return category


def create_category(db: Session, data: CategoryCreate) -> ComplaintCategory:
    if db.scalar(select(ComplaintCategory).where(ComplaintCategory.slug == data.slug)) is not None:
        raise ConflictError(f"Category slug '{data.slug}' already exists.")
    cat = ComplaintCategory(
        slug=data.slug,
        name=data.name.strip(),
        description=data.description,
        default_priority_weight=data.default_priority_weight,
        is_active=True,
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


def update_category(db: Session, category_id: uuid.UUID, data: CategoryUpdate) -> ComplaintCategory:
    cat = get_category(db, category_id)
    if data.name is not None:
        cat.name = data.name.strip()
    if data.description is not None:
        cat.description = data.description
    if data.default_priority_weight is not None:
        cat.default_priority_weight = data.default_priority_weight
    if data.is_active is not None:
        cat.is_active = data.is_active
    db.commit()
    db.refresh(cat)
    return cat
