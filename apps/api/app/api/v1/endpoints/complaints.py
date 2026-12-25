from __future__ import annotations

import uuid
from typing import Literal
from fastapi import APIRouter, Depends, File, Form, Query, Response, UploadFile, status
from sqlalchemy.orm import Session

from app.core.permissions import RoleSlug
from app.db.models import User
from app.db.session import get_db
from app.dependencies import get_current_user, require_roles
from app.schemas.common import PaginatedResponse
from app.schemas.complaint import (
    AssignmentCreateRequest,
    AssignmentOut,
    ComplaintCreate,
    ComplaintImageOut,
    ComplaintOut,
    ComplaintOverrideRequest,
    ComplaintPublicTrackOut,
    ComplaintUpdate,
    ResolutionEvidenceOut,
    StatusHistoryOut,
    StatusTransitionRequest,
)
from app.services import complaint_service

router = APIRouter(prefix="/complaints", tags=["complaints"])


@router.post("", response_model=ComplaintOut, status_code=status.HTTP_201_CREATED)
def create_complaint(
    payload: ComplaintCreate,
    current_user: User = Depends(require_roles(RoleSlug.CITIZEN)),
    db: Session = Depends(get_db),
) -> ComplaintOut:
    complaint = complaint_service.create_complaint(db, current_user, payload)
    return ComplaintOut.model_validate(complaint)


@router.get("/track/{tracking_code}", response_model=ComplaintPublicTrackOut)
def track_complaint_public(tracking_code: str, db: Session = Depends(get_db)) -> ComplaintPublicTrackOut:
    return complaint_service.get_public_tracking(db, tracking_code)


@router.get("", response_model=PaginatedResponse[ComplaintOut])
def list_complaints(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    status_filter: str | None = Query(default=None, alias="status"),
    category_id: uuid.UUID | None = Query(default=None),
    priority: str | None = Query(default=None),
    q: str | None = Query(default=None),
    sort_by: Literal["created_at", "priority", "status"] = Query(default="created_at"),
    sort_order: Literal["asc", "desc"] = Query(default="desc"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PaginatedResponse[ComplaintOut]:
    items, total = complaint_service.list_complaints(
        db=db,
        actor=current_user,
        page=page,
        page_size=page_size,
        status_filter=status_filter,
        category_id=category_id,
        priority_filter=priority,
        q=q,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    return PaginatedResponse[ComplaintOut](
        items=[ComplaintOut.model_validate(c) for c in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=complaint_service.compute_total_pages(total, page_size),
    )


@router.get("/{complaint_id}", response_model=ComplaintOut)
def get_complaint(
    complaint_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ComplaintOut:
    complaint = complaint_service.get_complaint_for_actor(db, complaint_id, current_user)
    return ComplaintOut.model_validate(complaint)


@router.patch("/{complaint_id}", response_model=ComplaintOut)
def update_complaint(
    complaint_id: uuid.UUID,
    payload: ComplaintUpdate,
    current_user: User = Depends(require_roles(RoleSlug.CITIZEN)),
    db: Session = Depends(get_db),
) -> ComplaintOut:
    complaint = complaint_service.update_citizen_complaint(db, complaint_id, current_user, payload)
    return ComplaintOut.model_validate(complaint)


@router.patch("/{complaint_id}/override", response_model=ComplaintOut)
def override_complaint(
    complaint_id: uuid.UUID,
    payload: ComplaintOverrideRequest,
    current_user: User = Depends(require_roles(RoleSlug.COMPLAINT_OFFICER, RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> ComplaintOut:
    complaint = complaint_service.override_complaint(db, complaint_id, current_user, payload)
    return ComplaintOut.model_validate(complaint)


@router.post("/{complaint_id}/status", response_model=ComplaintOut)
def transition_status(
    complaint_id: uuid.UUID,
    payload: StatusTransitionRequest,
    current_user: User = Depends(
        require_roles(RoleSlug.FIELD_STAFF, RoleSlug.COMPLAINT_OFFICER, RoleSlug.AUTHORITY_ADMIN)
    ),
    db: Session = Depends(get_db),
) -> ComplaintOut:
    complaint = complaint_service.transition_status(db, complaint_id, current_user, payload)
    return ComplaintOut.model_validate(complaint)


@router.get("/{complaint_id}/history", response_model=list[StatusHistoryOut])
def get_history(
    complaint_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[StatusHistoryOut]:
    complaint = complaint_service.get_complaint_for_actor(db, complaint_id, current_user)
    return [StatusHistoryOut.model_validate(h) for h in complaint.status_history]


@router.post("/{complaint_id}/assign", response_model=AssignmentOut, status_code=status.HTTP_201_CREATED)
def assign_complaint(
    complaint_id: uuid.UUID,
    payload: AssignmentCreateRequest,
    current_user: User = Depends(require_roles(RoleSlug.COMPLAINT_OFFICER, RoleSlug.AUTHORITY_ADMIN)),
    db: Session = Depends(get_db),
) -> AssignmentOut:
    assignment = complaint_service.assign_complaint(db, complaint_id, current_user, payload)
    return AssignmentOut.model_validate(assignment)


@router.get("/{complaint_id}/assignments", response_model=list[AssignmentOut])
def list_assignments(
    complaint_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[AssignmentOut]:
    complaint = complaint_service.get_complaint_for_actor(db, complaint_id, current_user)
    return [AssignmentOut.model_validate(a) for a in complaint.assignments]


@router.post("/{complaint_id}/images", response_model=ComplaintImageOut, status_code=status.HTTP_201_CREATED)
async def upload_image(
    complaint_id: uuid.UUID,
    file: UploadFile = File(...),
    current_user: User = Depends(require_roles(RoleSlug.CITIZEN)),
    db: Session = Depends(get_db),
) -> ComplaintImageOut:
    data = await file.read()
    img = complaint_service.upload_complaint_image(db, complaint_id, current_user, file.filename, data)
    return ComplaintImageOut.model_validate(img)


@router.get("/{complaint_id}/images/{image_id}")
def download_image(
    complaint_id: uuid.UUID,
    image_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    content, media_type = complaint_service.get_complaint_image_content(
        db, complaint_id, image_id, current_user
    )
    return Response(content=content, media_type=media_type)


@router.post("/{complaint_id}/evidence", response_model=ResolutionEvidenceOut, status_code=status.HTTP_201_CREATED)
async def add_evidence(
    complaint_id: uuid.UUID,
    note: str = Form(...),
    file: UploadFile | None = File(default=None),
    current_user: User = Depends(
        require_roles(RoleSlug.FIELD_STAFF, RoleSlug.COMPLAINT_OFFICER, RoleSlug.AUTHORITY_ADMIN)
    ),
    db: Session = Depends(get_db),
) -> ResolutionEvidenceOut:
    image_bytes = await file.read() if file is not None else None
    ev = complaint_service.add_resolution_evidence(db, complaint_id, current_user, note, image_bytes)
    return ResolutionEvidenceOut.model_validate(ev)


@router.get("/{complaint_id}/evidence", response_model=list[ResolutionEvidenceOut])
def list_evidence(
    complaint_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ResolutionEvidenceOut]:
    complaint = complaint_service.get_complaint_for_actor(db, complaint_id, current_user)
    return [ResolutionEvidenceOut.model_validate(e) for e in complaint.resolution_evidence]
