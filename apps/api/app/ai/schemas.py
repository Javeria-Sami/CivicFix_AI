from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

ApprovedCategorySlug = Literal[
    "road_damage",
    "garbage_accumulation",
    "water_leakage",
    "drainage_sewerage",
    "damaged_streetlights",
]


class ClassificationOutput(BaseModel):
    predicted_category: ApprovedCategorySlug
    subcategory: str | None = Field(default=None, max_length=100)
    confidence: float = Field(ge=0.0, le=1.0)
    reasoning_summary: str = Field(min_length=5, max_length=500)
    alternative_category: ApprovedCategorySlug | None = None
    needs_human_review: bool = True
    model_identifier: str = "unknown"
    analysis_timestamp: datetime | None = None


class SummarizationOutput(BaseModel):
    summary: str = Field(min_length=5, max_length=600)
    uncertainty_note: str | None = Field(default=None, max_length=300)


class ImageAnalysisOutput(BaseModel):
    image_description: str = Field(min_length=5, max_length=600)
    visible_issue_indicators: list[str] = Field(default_factory=list, max_length=10)
    suggested_category: ApprovedCategorySlug | None = None
    confidence: float = Field(ge=0.0, le=1.0)
    limitations: str = Field(min_length=5, max_length=400)
    needs_human_review: bool = True


class PriorityFactor(BaseModel):
    factor: str
    points: int
    reason: str


class PriorityResult(BaseModel):
    priority_score: int = Field(ge=0, le=100)
    priority_level: Literal["low", "medium", "high", "critical"]
    contributing_factors: list[PriorityFactor]
    explanation: str
    ruleset_version: str
    calculated_at: datetime


class DuplicateMatchOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    complaint_id: uuid.UUID
    candidate_complaint_id: uuid.UUID
    candidate_tracking_code: str | None = None
    candidate_summary: str | None = None
    distance_meters: float
    text_similarity: float
    combined_score: float
    match_level: str
    review_status: str
    reviewed_by: uuid.UUID | None = None
    reviewed_at: datetime | None = None
    created_at: datetime


class DuplicateReviewRequest(BaseModel):
    review_status: Literal["confirmed", "dismissed"]


class AIAnalysisOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    complaint_id: uuid.UUID
    version: int
    is_latest: bool
    model_name: str
    suggested_category_slug: str | None
    subcategory: str | None
    summary: str | None
    image_evidence: str | None
    confidence: float | None
    needs_human_review: bool
    recommended_priority: str | None
    priority_score: float | None
    priority_rationale: dict | None
    classification_data: dict | None
    image_analysis_data: dict | None
    ruleset_version: str | None
    raw_status: str
    error_message: str | None
    created_at: datetime


class CitizenAISummaryOut(BaseModel):
    """Sanitized AI view for citizens — hides internal prompts, embeddings, and raw model errors."""
    complaint_id: uuid.UUID
    ai_status: str
    suggested_category_slug: str | None = None
    plain_language_note: str
    summary: str | None = None
    recommended_priority: str | None = None
