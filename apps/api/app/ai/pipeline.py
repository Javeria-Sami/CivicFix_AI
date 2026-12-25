from __future__ import annotations

import uuid
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.ai.classification import classify_complaint
from app.ai.client import GeminiClient, gemini_client
from app.ai.duplicate_detection import detect_and_store_duplicates
from app.ai.embeddings import generate_complaint_embedding
from app.ai.exceptions import AIError, AIUnavailableError
from app.ai.image_analysis import analyze_complaint_image
from app.ai.priority import RULESET_VERSION, compute_priority_score
from app.ai.summarization import summarize_complaint
from app.core.logging import get_logger
from app.db.models import AIAnalysis, Complaint
from app.settings import settings
from app.storage.factory import get_storage_backend

logger = get_logger(__name__)


def run_ai_pipeline_for_complaint(
    db: Session,
    complaint: Complaint,
    client: GeminiClient = gemini_client,
) -> AIAnalysis:
    """Run controlled multimodal AI pipeline; never discards complaint on provider failure."""
    prev_version = db.scalar(
        select(func.max(AIAnalysis.version)).where(AIAnalysis.complaint_id == complaint.id)
    ) or 0
    next_version = prev_version + 1

    # Mark prior versions as non-latest
    existing_rows = db.scalars(
        select(AIAnalysis).where(AIAnalysis.complaint_id == complaint.id, AIAnalysis.is_latest.is_(True))
    ).all()
    for row in existing_rows:
        row.is_latest = False

    complaint.ai_status = "processing"
    db.flush()

    image_output = None
    image_evidence_text: str | None = None
    classification_output = None
    summary_output = None
    embedding: list[float] | None = None
    raw_status = "completed"
    error_msg: str | None = None

    # Step 1: Optional Image Understanding
    if complaint.images:
        first_img = complaint.images[0]
        try:
            img_bytes = get_storage_backend().read_bytes(first_img.storage_key)
            image_output = analyze_complaint_image(
                image_bytes=img_bytes,
                content_type=first_img.content_type,
                description=complaint.description,
                client=client,
            )
            image_evidence_text = image_output.image_description
        except AIUnavailableError as exc:
            raw_status = "unavailable"
            error_msg = str(exc)[:250]
        except Exception as exc:
            # Image failure does not discard text analysis
            logger.warning("Image analysis failed for complaint_id=%s: %s", complaint.id, type(exc).__name__)
            image_evidence_text = "Image analysis unavailable."

    # Step 2: Text Classification, Summarization, Embeddings (unless already unavailable)
    if raw_status != "unavailable":
        try:
            classification_output = classify_complaint(
                title=complaint.title,
                description=complaint.description,
                image_evidence=image_evidence_text,
                client=client,
            )
            summary_output = summarize_complaint(
                title=complaint.title,
                description=complaint.description,
                address_text=complaint.address_text,
                client=client,
            )
            embed_input = f"{complaint.title or ''} {complaint.description}".strip()
            embedding = generate_complaint_embedding(embed_input, client=client)
        except AIUnavailableError as exc:
            raw_status = "unavailable"
            error_msg = str(exc)[:250]
        except AIError as exc:
            raw_status = "failed"
            error_msg = str(exc)[:250]
        except Exception as exc:
            raw_status = "failed"
            error_msg = f"Unexpected AI error: {type(exc).__name__}"

    # Step 3: Hybrid Duplicate Detection (only if embedding succeeded)
    matches = []
    if embedding:
        matches = detect_and_store_duplicates(db, complaint, embedding)

    # Step 4: Deterministic Priority Scoring (always runs regardless of Gemini availability)
    priority_res = compute_priority_score(
        category_slug=complaint.category.slug,
        description=complaint.description,
        has_image=len(complaint.images) > 0,
        nearby_duplicate_count=len(matches),
        created_at=complaint.created_at,
    )

    if not complaint.priority_overridden:
        complaint.priority = priority_res.priority_level
    complaint.ai_status = raw_status

    analysis = AIAnalysis(
        complaint_id=complaint.id,
        version=next_version,
        is_latest=True,
        model_name=settings.gemini_model if raw_status == "completed" else "deterministic-fallback",
        suggested_category_slug=classification_output.predicted_category if classification_output else None,
        subcategory=None,
        summary=summary_output.summary if summary_output else None,
        image_evidence=image_evidence_text,
        confidence=classification_output.confidence if classification_output else None,
        needs_human_review=classification_output.needs_human_review if classification_output else True,
        recommended_priority=priority_res.priority_level,
        priority_score=float(priority_res.priority_score),
        priority_rationale=priority_res.model_dump(mode="json"),
        classification_data=classification_output.model_dump(mode="json") if classification_output else None,
        image_analysis_data=image_output.model_dump(mode="json") if image_output else None,
        ruleset_version=RULESET_VERSION,
        error_message=error_msg,
        embedding_vector=embedding,
        raw_status=raw_status,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    return analysis
