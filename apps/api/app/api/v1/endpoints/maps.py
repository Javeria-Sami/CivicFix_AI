from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.permissions import RoleSlug
from app.db.models import User
from app.db.session import get_db
from app.dependencies import require_roles
from app.schemas.complaint import AuthorityMapMarker, PublicMapMarker
from app.services import complaint_service

router = APIRouter(prefix="/maps", tags=["maps"])


@router.get("/public", response_model=list[PublicMapMarker])
def public_map_markers(
    category: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
) -> list[PublicMapMarker]:
    return complaint_service.get_public_map_markers(db, category_slug=category, status_filter=status_filter)


@router.get("/authority", response_model=list[AuthorityMapMarker])
def authority_map_markers(
    category: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    priority: str | None = Query(default=None),
    min_lat: float | None = Query(default=None, ge=-90, le=90),
    max_lat: float | None = Query(default=None, ge=-90, le=90),
    min_lng: float | None = Query(default=None, ge=-180, le=180),
    max_lng: float | None = Query(default=None, ge=-180, le=180),
    current_user: User = Depends(
        require_roles(RoleSlug.FIELD_STAFF, RoleSlug.COMPLAINT_OFFICER, RoleSlug.AUTHORITY_ADMIN)
    ),
    db: Session = Depends(get_db),
) -> list[AuthorityMapMarker]:
    return complaint_service.get_authority_map_markers(
        db=db,
        actor=current_user,
        category_slug=category,
        status_filter=status_filter,
        priority_filter=priority,
        min_lat=min_lat,
        max_lat=max_lat,
        min_lng=min_lng,
        max_lng=max_lng,
    )
