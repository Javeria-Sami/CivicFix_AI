from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

ComplaintStatusLiteral = Literal[
    "submitted",
    "under_review",
    "assigned",
    "in_progress",
    "resolved",
    "rejected",
]

PriorityLiteral = Literal["low", "medium", "high", "critical"]


class ComplaintCreate(BaseModel):
    category_id: uuid.UUID
    title: str | None = Field(default=None, max_length=160)
    description: str = Field(min_length=10, max_length=2000)
    address_text: str | None = Field(default=None, max_length=255)
    latitude: float = Field(ge=-90.0, le=90.0)
    longitude: float = Field(ge=-180.0, le=180.0)


class ComplaintUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=160)
    description: str | None = Field(default=None, min_length=10, max_length=2000)
    address_text: str | None = Field(default=None, max_length=255)
    latitude: float | None = Field(default=None, ge=-90.0, le=90.0)
    longitude: float | None = Field(default=None, ge=-180.0, le=180.0)


class ComplaintOverrideRequest(BaseModel):
    category_id: uuid.UUID | None = None
    priority: PriorityLiteral | None = None
    note: str | None = Field(default=None, max_length=500)


class StatusTransitionRequest(BaseModel):
    new_status: ComplaintStatusLiteral
    note: str | None = Field(default=None, max_length=1000)


class AssignmentCreateRequest(BaseModel):
    assigned_to: uuid.UUID
    team_name: str | None = Field(default=None, max_length=100)
    notes: str | None = Field(default=None, max_length=1000)


class ComplaintImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    original_filename: str | None
    content_type: str
    file_size_bytes: int
    created_at: datetime


class StatusHistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    previous_status: str | None
    new_status: str
    changed_by: uuid.UUID
    note: str | None
    created_at: datetime


class AssignmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    complaint_id: uuid.UUID
    assigned_to: uuid.UUID
    assigned_by: uuid.UUID
    team_name: str | None
    notes: str | None
    is_active: bool
    assigned_at: datetime


class ResolutionEvidenceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    complaint_id: uuid.UUID
    uploaded_by: uuid.UUID
    storage_key: str | None
    content_type: str | None
    note: str
    created_at: datetime


class CategoryBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    slug: str
    name: str


class ComplaintOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    tracking_code: str
    reporter_id: uuid.UUID
    category: CategoryBrief
    title: str | None
    description: str
    address_text: str | None
    latitude: float
    longitude: float
    status: str
    priority: str
    priority_overridden: bool
    ai_status: str
    created_at: datetime
    updated_at: datetime
    images: list[ComplaintImageOut] = []


class ComplaintPublicTrackOut(BaseModel):
    tracking_code: str
    category: CategoryBrief
    status: str
    priority: str
    approx_latitude: float
    approx_longitude: float
    created_at: datetime
    updated_at: datetime
    history: list[StatusHistoryOut] = []


class PublicMapMarker(BaseModel):
    tracking_code: str
    category_slug: str
    category_name: str
    status: str
    approx_latitude: float
    approx_longitude: float
    created_at: datetime


class AuthorityMapMarker(BaseModel):
    id: uuid.UUID
    tracking_code: str
    category_slug: str
    category_name: str
    status: str
    priority: str
    latitude: float
    longitude: float
    created_at: datetime


class AnalyticsSummaryOut(BaseModel):
    total_complaints: int
    by_status: dict[str, int]
    by_category: dict[str, int]
    by_priority: dict[str, int]
