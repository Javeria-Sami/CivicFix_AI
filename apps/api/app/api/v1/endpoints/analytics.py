from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.permissions import RoleSlug
from app.db.models import User
from app.db.session import get_db
from app.dependencies import require_roles
from app.schemas.complaint import AnalyticsSummaryOut
from app.services import complaint_service

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary", response_model=AnalyticsSummaryOut)
def analytics_summary(
    _: User = Depends(require_roles(RoleSlug.COMPLAINT_OFFICER, RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> AnalyticsSummaryOut:
    return complaint_service.get_analytics_summary(db)
