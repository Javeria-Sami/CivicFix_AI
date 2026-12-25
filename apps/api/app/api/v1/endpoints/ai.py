from __future__ import annotations

import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.pipeline import run_ai_pipeline_for_complaint
from app.ai.schemas import (
    AIAnalysisOut,
    CitizenAISummaryOut,
    DuplicateMatchOut,
    DuplicateReviewRequest,
)
from app.core.exceptions import ForbiddenError, NotFoundError
from app.core.permissions import RoleSlug
from app.db.models import AIAnalysis, Complaint, DuplicateMatch, User
from app.db.session import get_db
from app.dependencies import get_current_user, require_roles
from app.services import complaint_service

router = APIRouter(tags=["ai"])

CATEGORY_DISPLAY = {
    "road_damage": "Road Damage",
    "garbage_accumulation": "Garbage Accumulation",
    "water_leakage": "Water Leakage",
    "drainage_sewerage": "Drainage and Sewerage",
    "damaged_streetlights": "Damaged Streetlight",
}


@router.get("/complaints/{complaint_id}/ai", response_model=AIAnalysisOut | CitizenAISummaryOut)
def get_complaint_ai_analysis(
    complaint_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    role = current_user.role.slug
    if role == RoleSlug.FIELD_STAFF.value:
        raise ForbiddenError("Field staff cannot access internal AI triage records.")

    complaint = complaint_service.get_complaint_for_actor(db, complaint_id, current_user)
    analysis = db.scalar(
        select(AIAnalysis).where(
            AIAnalysis.complaint_id == complaint.id,
            AIAnalysis.is_latest.is_(True),
        )
    )

    if role == RoleSlug.CITIZEN.value:
        if analysis is None or analysis.raw_status in {"pending", "unavailable", "failed"}:
            return CitizenAISummaryOut(
                complaint_id=complaint.id,
                ai_status=complaint.ai_status,
                plain_language_note="Your complaint has been saved and will be reviewed by municipal staff.",
            )
        cat_label = CATEGORY_DISPLAY.get(analysis.suggested_category_slug or "", "Community Issue")
        return CitizenAISummaryOut(
            complaint_id=complaint.id,
            ai_status=analysis.raw_status,
            suggested_category_slug=analysis.suggested_category_slug,
            plain_language_note=f"We identified your problem as {cat_label}.",
            summary=analysis.summary,
            recommended_priority=analysis.recommended_priority,
        )

    if analysis is None:
        raise NotFoundError("No AI analysis record found for this complaint.")
    return AIAnalysisOut.model_validate(analysis)


@router.post("/complaints/{complaint_id}/ai/reanalyze", response_model=AIAnalysisOut)
def reanalyze_complaint(
    complaint_id: uuid.UUID,
    current_user: User = Depends(require_roles(RoleSlug.COMPLAINT_OFFICER, RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> AIAnalysisOut:
    complaint = complaint_service.get_complaint_for_actor(db, complaint_id, current_user)
    analysis = run_ai_pipeline_for_complaint(db, complaint)
    return AIAnalysisOut.model_validate(analysis)


@router.get("/complaints/{complaint_id}/duplicates", response_model=list[DuplicateMatchOut])
def get_duplicate_candidates(
    complaint_id: uuid.UUID,
    current_user: User = Depends(require_roles(RoleSlug.COMPLAINT_OFFICER, RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> list[DuplicateMatchOut]:
    complaint = complaint_service.get_complaint_for_actor(db, complaint_id, current_user)
    matches = db.scalars(
        select(DuplicateMatch)
        .where(DuplicateMatch.complaint_id == complaint.id)
        .order_by(DuplicateMatch.combined_score.desc())
    ).all()

    results: list[DuplicateMatchOut] = []
    for m in matches:
        cand = db.scalar(select(Complaint).where(Complaint.id == m.candidate_complaint_id))
        out = DuplicateMatchOut.model_validate(m)
        if cand is not None:
            out.candidate_tracking_code = cand.tracking_code
            out.candidate_summary = cand.description[:140]
        results.append(out)
    return results


@router.patch("/duplicates/{match_id}", response_model=DuplicateMatchOut)
def review_duplicate_match(
    match_id: uuid.UUID,
    payload: DuplicateReviewRequest,
    current_user: User = Depends(require_roles(RoleSlug.COMPLAINT_OFFICER, RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> DuplicateMatchOut:
    match = db.scalar(select(DuplicateMatch).where(DuplicateMatch.id == match_id))
    if match is None:
        raise NotFoundError("Duplicate match record not found.")

    match.review_status = payload.review_status
    match.reviewed_by = current_user.id
    match.reviewed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(match)
    return DuplicateMatchOut.model_validate(match)
