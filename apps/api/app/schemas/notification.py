from __future__ import annotations

import uuid
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    user_id: uuid.UUID
    complaint_id: uuid.UUID | None = None
    notification_type: str
    title: str
    message: str
    is_read: bool
    read_at: datetime | None = None
    created_at: datetime


class UnreadCountOut(BaseModel):
    unread_count: int


class MarkAllReadOut(BaseModel):
    marked_count: int
