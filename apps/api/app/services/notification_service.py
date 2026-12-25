from __future__ import annotations

import uuid
from datetime import datetime, timezone
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenError, NotFoundError
from app.db.models import Notification, User


def stage_notification(
    db: Session,
    user_id: uuid.UUID,
    title: str,
    message: str,
    notification_type: str,
    complaint_id: uuid.UUID | None = None,
) -> Notification:
    """Stage a notification inside the active DB transaction (committed with business op)."""
    notif = Notification(
        user_id=user_id,
        complaint_id=complaint_id,
        notification_type=notification_type,
        title=title[:160],
        message=message,
        is_read=False,
    )
    db.add(notif)
    return notif


def list_user_notifications(
    db: Session,
    user_id: uuid.UUID,
    page: int = 1,
    page_size: int = 20,
    unread_only: bool = False,
) -> tuple[list[Notification], int]:
    stmt = select(Notification).where(Notification.user_id == user_id)
    if unread_only:
        stmt = stmt.where(Notification.is_read.is_(False))
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    stmt = stmt.order_by(Notification.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    return list(db.scalars(stmt).all()), total


def get_unread_count(db: Session, user_id: uuid.UUID) -> int:
    return (
        db.scalar(
            select(func.count(Notification.id)).where(
                Notification.user_id == user_id,
                Notification.is_read.is_(False),
            )
        )
        or 0
    )


def mark_notification_read(db: Session, notification_id: uuid.UUID, actor: User) -> Notification:
    notif = db.scalar(select(Notification).where(Notification.id == notification_id))
    if notif is None:
        raise NotFoundError("Notification not found.")
    if notif.user_id != actor.id:
        raise ForbiddenError("You can only modify your own notifications.")
    if not notif.is_read:
        notif.is_read = True
        notif.read_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(notif)
    return notif


def mark_all_notifications_read(db: Session, actor: User) -> int:
    unread = db.scalars(
        select(Notification).where(
            Notification.user_id == actor.id,
            Notification.is_read.is_(False),
        )
    ).all()
    now = datetime.now(timezone.utc)
    for n in unread:
        n.is_read = True
        n.read_at = now
    db.commit()
    return len(unread)
