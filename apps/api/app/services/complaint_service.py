from __future__ import annotations

import math
import secrets
import uuid
from datetime import datetime, timezone
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.exceptions import AppError, ForbiddenError, NotFoundError
from app.core.permissions import RoleSlug, TRIAGE_ROLES
from app.db.models import (
    Complaint,
    ComplaintAssignment,
    ComplaintCategory,
    ComplaintImage,
    ComplaintStatusHistory,
    ResolutionEvidence,
    User,
)
from app.db.types import to_wkt_point
from app.schemas.complaint import (
    AnalyticsSummaryOut,
    AssignmentCreateRequest,
    AuthorityMapMarker,
    ComplaintCreate,
    ComplaintOverrideRequest,
    ComplaintPublicTrackOut,
    ComplaintUpdate,
    PublicMapMarker,
    StatusTransitionRequest,
)
from app.storage.base import build_storage_key, validate_and_inspect_image
from app.storage.factory import get_storage_backend
from app.services.notification_service import stage_notification

MAX_IMAGES_PER_COMPLAINT = 3

# Approved state machine from docs/WORKFLOWS_AND_USE_CASES.md
VALID_TRANSITIONS: dict[str, set[str]] = {
    "submitted": {"under_review", "assigned", "rejected"},
    "under_review": {"assigned", "rejected"},
    "assigned": {"in_progress", "under_review"},
    "in_progress": {"resolved"},
    "resolved": set(),
    "rejected": set(),
}


def _generate_tracking_code(db: Session) -> str:
    year = datetime.now(timezone.utc).year
    for _ in range(10):
        suffix = secrets.token_hex(3).upper()
        code = f"CFX-{year}-{suffix}"
        if db.scalar(select(Complaint.id).where(Complaint.tracking_code == code)) is None:
            return code
    raise AppError("Failed to generate unique tracking code.", status_code=500, code="TRACKING_CODE_ERROR")


def _is_assigned_to_user(db: Session, complaint_id: uuid.UUID, user_id: uuid.UUID) -> bool:
    row = db.scalar(
        select(ComplaintAssignment.id).where(
            ComplaintAssignment.complaint_id == complaint_id,
            ComplaintAssignment.assigned_to == user_id,
            ComplaintAssignment.is_active.is_(True),
        )
    )
    return row is not None


def create_complaint(db: Session, actor: User, data: ComplaintCreate) -> Complaint:
    category = db.scalar(
        select(ComplaintCategory).where(
            ComplaintCategory.id == data.category_id,
            ComplaintCategory.is_active.is_(True),
        )
    )
    if category is None:
        raise AppError("Selected complaint category is invalid or inactive.", status_code=400, code="INVALID_CATEGORY")

    complaint = Complaint(
        tracking_code=_generate_tracking_code(db),
        reporter_id=actor.id,
        category_id=category.id,
        title=data.title.strip() if data.title else None,
        description=data.description.strip(),
        address_text=data.address_text.strip() if data.address_text else None,
        latitude=data.latitude,
        longitude=data.longitude,
        location_geog=to_wkt_point(data.latitude, data.longitude),
        status="submitted",
        priority="medium",
        ai_status="pending",
    )
    db.add(complaint)
    db.flush()

    db.add(
        ComplaintStatusHistory(
            complaint_id=complaint.id,
            previous_status=None,
            new_status="submitted",
            changed_by=actor.id,
            note="Complaint submitted by citizen.",
        )
    )
    stage_notification(
        db=db,
        user_id=actor.id,
        title=f"Complaint {complaint.tracking_code} submitted",
        message="Your complaint has been saved and queued for review.",
        notification_type="complaint_submitted",
        complaint_id=complaint.id,
    )
    db.commit()
    db.refresh(complaint)

    # Trigger controlled AI pipeline (never fails complaint submission)
    try:
        from app.ai.pipeline import run_ai_pipeline_for_complaint
        run_ai_pipeline_for_complaint(db, complaint)
        db.refresh(complaint)
    except Exception:
        pass

    return complaint


def get_complaint_for_actor(db: Session, complaint_id: uuid.UUID, actor: User) -> Complaint:
    complaint = db.scalar(
        select(Complaint).where(Complaint.id == complaint_id, Complaint.deleted_at.is_(None))
    )
    if complaint is None:
        raise NotFoundError("Complaint not found.")

    role = actor.role.slug
    if role == RoleSlug.CITIZEN.value and complaint.reporter_id != actor.id:
        raise ForbiddenError("You can only view your own complaints.")
    if role == RoleSlug.FIELD_STAFF.value and not _is_assigned_to_user(db, complaint.id, actor.id):
        raise ForbiddenError("You can only view complaints assigned to you.")
    return complaint


def get_public_tracking(db: Session, tracking_code: str) -> ComplaintPublicTrackOut:
    complaint = db.scalar(
        select(Complaint).where(
            Complaint.tracking_code == tracking_code.strip().upper(),
            Complaint.deleted_at.is_(None),
        )
    )
    if complaint is None:
        raise NotFoundError("No complaint found with that tracking code.")

    return ComplaintPublicTrackOut(
        tracking_code=complaint.tracking_code,
        category=complaint.category,
        status=complaint.status,
        priority=complaint.priority,
        approx_latitude=round(complaint.latitude, 3),
        approx_longitude=round(complaint.longitude, 3),
        created_at=complaint.created_at,
        updated_at=complaint.updated_at,
        history=complaint.status_history,
    )


def list_complaints(
    db: Session,
    actor: User,
    page: int = 1,
    page_size: int = 20,
    status_filter: str | None = None,
    category_id: uuid.UUID | None = None,
    priority_filter: str | None = None,
    q: str | None = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
) -> tuple[list[Complaint], int]:
    stmt = select(Complaint).where(Complaint.deleted_at.is_(None))

    role = actor.role.slug
    if role == RoleSlug.CITIZEN.value:
        stmt = stmt.where(Complaint.reporter_id == actor.id)
    elif role == RoleSlug.FIELD_STAFF.value:
        assigned_subq = select(ComplaintAssignment.complaint_id).where(
            ComplaintAssignment.assigned_to == actor.id,
            ComplaintAssignment.is_active.is_(True),
        )
        stmt = stmt.where(Complaint.id.in_(assigned_subq))

    if status_filter:
        stmt = stmt.where(Complaint.status == status_filter)
    if category_id:
        stmt = stmt.where(Complaint.category_id == category_id)
    if priority_filter:
        stmt = stmt.where(Complaint.priority == priority_filter)
    if q and q.strip():
        term = f"%{q.strip()}%"
        stmt = stmt.where(or_(Complaint.tracking_code.ilike(term), Complaint.description.ilike(term)))

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0

    sort_col = {
        "created_at": Complaint.created_at,
        "priority": Complaint.priority,
        "status": Complaint.status,
    }.get(sort_by, Complaint.created_at)
    stmt = stmt.order_by(sort_col.asc() if sort_order == "asc" else sort_col.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    return list(db.scalars(stmt).all()), total


def update_citizen_complaint(
    db: Session, complaint_id: uuid.UUID, actor: User, data: ComplaintUpdate
) -> Complaint:
    complaint = get_complaint_for_actor(db, complaint_id, actor)
    if complaint.reporter_id != actor.id:
        raise ForbiddenError("Only the reporting citizen can edit this complaint.")
    if complaint.status != "submitted":
        raise AppError(
            "Complaints can only be edited while status is 'submitted'.",
            status_code=409,
            code="EDIT_LOCKED",
        )

    if data.title is not None:
        complaint.title = data.title.strip()
    if data.description is not None:
        complaint.description = data.description.strip()
    if data.address_text is not None:
        complaint.address_text = data.address_text.strip()
    if data.latitude is not None:
        complaint.latitude = data.latitude
    if data.longitude is not None:
        complaint.longitude = data.longitude
    if data.latitude is not None or data.longitude is not None:
        complaint.location_geog = to_wkt_point(complaint.latitude, complaint.longitude)

    db.commit()
    db.refresh(complaint)

    # Trigger controlled AI pipeline (never fails complaint submission)
    try:
        from app.ai.pipeline import run_ai_pipeline_for_complaint
        run_ai_pipeline_for_complaint(db, complaint)
        db.refresh(complaint)
    except Exception:
        pass

    return complaint


def override_complaint(
    db: Session, complaint_id: uuid.UUID, actor: User, data: ComplaintOverrideRequest
) -> Complaint:
    complaint = get_complaint_for_actor(db, complaint_id, actor)
    notes: list[str] = []
    if data.category_id is not None:
        cat = db.scalar(select(ComplaintCategory).where(ComplaintCategory.id == data.category_id, ComplaintCategory.is_active.is_(True)))
        if cat is None:
            raise AppError("Invalid or inactive category.", status_code=400, code="INVALID_CATEGORY")
        complaint.category_id = cat.id
        notes.append(f"Category set to {cat.name}")
    if data.priority is not None:
        complaint.priority = data.priority
        complaint.priority_overridden = True
        notes.append(f"Priority overridden to {data.priority}")

    if notes:
        detail = "; ".join(notes) + (f" ({data.note})" if data.note else "")
        db.add(
            ComplaintStatusHistory(
                complaint_id=complaint.id,
                previous_status=complaint.status,
                new_status=complaint.status,
                changed_by=actor.id,
                note=detail,
            )
        )
    db.commit()
    db.refresh(complaint)

    # Trigger controlled AI pipeline (never fails complaint submission)
    try:
        from app.ai.pipeline import run_ai_pipeline_for_complaint
        run_ai_pipeline_for_complaint(db, complaint)
        db.refresh(complaint)
    except Exception:
        pass

    return complaint


def transition_status(
    db: Session, complaint_id: uuid.UUID, actor: User, data: StatusTransitionRequest
) -> Complaint:
    complaint = get_complaint_for_actor(db, complaint_id, actor)
    current = complaint.status
    target = data.new_status

    if target not in VALID_TRANSITIONS.get(current, set()):
        raise AppError(
            f"Invalid status transition from '{current}' to '{target}'.",
            status_code=400,
            code="INVALID_STATUS_TRANSITION",
        )

    role = actor.role.slug
    if role == RoleSlug.FIELD_STAFF.value:
        if not (current == "assigned" and target == "in_progress"):
            raise ForbiddenError("Field staff can only move an assigned complaint to 'in_progress'.")
    elif role not in {r.value for r in TRIAGE_ROLES}:
        raise ForbiddenError("You are not authorized to change complaint status.")

    if target == "rejected" and (not data.note or len(data.note.strip()) < 5):
        raise AppError("A rejection reason note (at least 5 characters) is required.", status_code=400, code="NOTE_REQUIRED")

    complaint.status = target
    db.add(
        ComplaintStatusHistory(
            complaint_id=complaint.id,
            previous_status=current,
            new_status=target,
            changed_by=actor.id,
            note=data.note.strip() if data.note else None,
        )
    )
    notif_type = (
        "complaint_resolved"
        if target == "resolved"
        else "complaint_rejected"
        if target == "rejected"
        else "status_changed"
    )
    stage_notification(
        db=db,
        user_id=complaint.reporter_id,
        title=f"Complaint {complaint.tracking_code} updated",
        message=f"Status changed from '{current}' to '{target}'.",
        notification_type=notif_type,
        complaint_id=complaint.id,
    )
    db.commit()
    db.refresh(complaint)

    # Trigger controlled AI pipeline (never fails complaint submission)
    try:
        from app.ai.pipeline import run_ai_pipeline_for_complaint
        run_ai_pipeline_for_complaint(db, complaint)
        db.refresh(complaint)
    except Exception:
        pass

    return complaint


def assign_complaint(
    db: Session, complaint_id: uuid.UUID, actor: User, data: AssignmentCreateRequest
) -> ComplaintAssignment:
    complaint = get_complaint_for_actor(db, complaint_id, actor)
    if complaint.status in {"resolved", "rejected"}:
        raise AppError("Cannot assign a resolved or rejected complaint.", status_code=409, code="ASSIGNMENT_CLOSED")

    assignee = db.scalar(select(User).where(User.id == data.assigned_to))
    if assignee is None or not assignee.is_active:
        raise AppError("Selected staff member does not exist or is inactive.", status_code=400, code="INVALID_ASSIGNEE")
    if assignee.role.slug != RoleSlug.FIELD_STAFF.value:
        raise AppError("Complaints can only be assigned to active Field Staff.", status_code=400, code="INVALID_ASSIGNEE_ROLE")

    active_assignments = db.scalars(
        select(ComplaintAssignment).where(
            ComplaintAssignment.complaint_id == complaint.id,
            ComplaintAssignment.is_active.is_(True),
        )
    ).all()
    now = datetime.now(timezone.utc)
    for old in active_assignments:
        old.is_active = False
        old.unassigned_at = now

    assignment = ComplaintAssignment(
        complaint_id=complaint.id,
        assigned_to=assignee.id,
        assigned_by=actor.id,
        team_name=data.team_name.strip() if data.team_name else None,
        notes=data.notes.strip() if data.notes else None,
        is_active=True,
    )
    db.add(assignment)

    if complaint.status in {"submitted", "under_review"}:
        prev = complaint.status
        complaint.status = "assigned"
        db.add(
            ComplaintStatusHistory(
                complaint_id=complaint.id,
                previous_status=prev,
                new_status="assigned",
                changed_by=actor.id,
                note=f"Assigned to {assignee.full_name}.",
            )
        )
        stage_notification(
            db=db,
            user_id=complaint.reporter_id,
            title=f"Complaint {complaint.tracking_code} assigned",
            message="Your complaint has been assigned to a field team for action.",
            notification_type="status_changed",
            complaint_id=complaint.id,
        )

    stage_notification(
        db=db,
        user_id=assignee.id,
        title=f"New task assigned: {complaint.tracking_code}",
        message="You have been assigned a community complaint. Open Resolutions to view details.",
        notification_type="complaint_assigned",
        complaint_id=complaint.id,
    )

    db.commit()
    db.refresh(assignment)
    return assignment


def upload_complaint_image(
    db: Session, complaint_id: uuid.UUID, actor: User, filename: str | None, data: bytes
) -> ComplaintImage:
    complaint = get_complaint_for_actor(db, complaint_id, actor)
    if complaint.reporter_id != actor.id:
        raise ForbiddenError("Only the reporting citizen can upload complaint images.")
    if len(complaint.images) >= MAX_IMAGES_PER_COMPLAINT:
        raise AppError(f"Maximum {MAX_IMAGES_PER_COMPLAINT} images allowed per complaint.", status_code=400, code="MAX_IMAGES_REACHED")

    mime, ext, sha256_hex = validate_and_inspect_image(data)
    key = build_storage_key("complaints", complaint.id, ext)
    storage = get_storage_backend()
    storage.save_bytes(key, data, mime)

    img = ComplaintImage(
        complaint_id=complaint.id,
        storage_key=key,
        original_filename=(filename or "upload")[:255],
        content_type=mime,
        file_size_bytes=len(data),
        sha256_hash=sha256_hex,
    )
    db.add(img)
    db.commit()
    db.refresh(img)
    return img


def get_complaint_image_content(
    db: Session, complaint_id: uuid.UUID, image_id: uuid.UUID, actor: User
) -> tuple[bytes, str]:
    complaint = get_complaint_for_actor(db, complaint_id, actor)
    img = db.scalar(
        select(ComplaintImage).where(
            ComplaintImage.id == image_id,
            ComplaintImage.complaint_id == complaint.id,
        )
    )
    if img is None:
        raise NotFoundError("Complaint image not found.")
    storage = get_storage_backend()
    return storage.read_bytes(img.storage_key), img.content_type


def add_resolution_evidence(
    db: Session,
    complaint_id: uuid.UUID,
    actor: User,
    note: str,
    image_bytes: bytes | None = None,
) -> ResolutionEvidence:
    complaint = get_complaint_for_actor(db, complaint_id, actor)
    if len(note.strip()) < 3:
        raise AppError("Resolution note must be at least 3 characters.", status_code=400, code="NOTE_REQUIRED")

    storage_key: str | None = None
    content_type: str | None = None
    if image_bytes is not None:
        mime, ext, _ = validate_and_inspect_image(image_bytes)
        storage_key = build_storage_key("evidence", complaint.id, ext)
        get_storage_backend().save_bytes(storage_key, image_bytes, mime)
        content_type = mime

    ev = ResolutionEvidence(
        complaint_id=complaint.id,
        uploaded_by=actor.id,
        storage_key=storage_key,
        content_type=content_type,
        note=note.strip(),
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)
    return ev


def get_public_map_markers(
    db: Session,
    category_slug: str | None = None,
    status_filter: str | None = None,
    limit: int = 200,
) -> list[PublicMapMarker]:
    stmt = select(Complaint).where(Complaint.deleted_at.is_(None), Complaint.status != "rejected")
    if category_slug:
        stmt = stmt.join(ComplaintCategory).where(ComplaintCategory.slug == category_slug)
    if status_filter:
        stmt = stmt.where(Complaint.status == status_filter)
    stmt = stmt.order_by(Complaint.created_at.desc()).limit(limit)
    rows = db.scalars(stmt).all()
    return [
        PublicMapMarker(
            tracking_code=c.tracking_code,
            category_slug=c.category.slug,
            category_name=c.category.name,
            status=c.status,
            approx_latitude=round(c.latitude, 3),
            approx_longitude=round(c.longitude, 3),
            created_at=c.created_at,
        )
        for c in rows
    ]


def get_authority_map_markers(
    db: Session,
    actor: User,
    category_slug: str | None = None,
    status_filter: str | None = None,
    priority_filter: str | None = None,
    min_lat: float | None = None,
    max_lat: float | None = None,
    min_lng: float | None = None,
    max_lng: float | None = None,
    limit: int = 500,
) -> list[AuthorityMapMarker]:
    stmt = select(Complaint).where(Complaint.deleted_at.is_(None))
    if actor.role.slug == RoleSlug.FIELD_STAFF.value:
        assigned_subq = select(ComplaintAssignment.complaint_id).where(
            ComplaintAssignment.assigned_to == actor.id,
            ComplaintAssignment.is_active.is_(True),
        )
        stmt = stmt.where(Complaint.id.in_(assigned_subq))
    if category_slug:
        stmt = stmt.join(ComplaintCategory).where(ComplaintCategory.slug == category_slug)
    if status_filter:
        stmt = stmt.where(Complaint.status == status_filter)
    if priority_filter:
        stmt = stmt.where(Complaint.priority == priority_filter)
    if None not in (min_lat, max_lat, min_lng, max_lng):
        stmt = stmt.where(
            Complaint.latitude >= min_lat,
            Complaint.latitude <= max_lat,
            Complaint.longitude >= min_lng,
            Complaint.longitude <= max_lng,
        )
    stmt = stmt.order_by(Complaint.created_at.desc()).limit(limit)
    rows = db.scalars(stmt).all()
    return [
        AuthorityMapMarker(
            id=c.id,
            tracking_code=c.tracking_code,
            category_slug=c.category.slug,
            category_name=c.category.name,
            status=c.status,
            priority=c.priority,
            latitude=c.latitude,
            longitude=c.longitude,
            created_at=c.created_at,
        )
        for c in rows
    ]


def get_analytics_summary(db: Session) -> AnalyticsSummaryOut:
    total = db.scalar(select(func.count(Complaint.id)).where(Complaint.deleted_at.is_(None))) or 0

    status_rows = db.execute(
        select(Complaint.status, func.count(Complaint.id))
        .where(Complaint.deleted_at.is_(None))
        .group_by(Complaint.status)
    ).all()
    priority_rows = db.execute(
        select(Complaint.priority, func.count(Complaint.id))
        .where(Complaint.deleted_at.is_(None))
        .group_by(Complaint.priority)
    ).all()
    category_rows = db.execute(
        select(ComplaintCategory.name, func.count(Complaint.id))
        .join(Complaint, Complaint.category_id == ComplaintCategory.id)
        .where(Complaint.deleted_at.is_(None))
        .group_by(ComplaintCategory.name)
    ).all()

    return AnalyticsSummaryOut(
        total_complaints=total,
        by_status={row[0]: row[1] for row in status_rows},
        by_category={row[0]: row[1] for row in category_rows},
        by_priority={row[0]: row[1] for row in priority_rows},
    )


def compute_total_pages(total: int, page_size: int) -> int:
    return max(1, math.ceil(total / page_size)) if total > 0 else 0
