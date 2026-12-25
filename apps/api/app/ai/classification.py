from __future__ import annotations

from datetime import datetime, timezone
from app.ai.client import GeminiClient, gemini_client
from app.ai.prompts import SYSTEM_GUARDRAIL, build_classification_prompt
from app.ai.schemas import ClassificationOutput
from app.settings import settings

REVIEW_CONFIDENCE_THRESHOLD = 0.75


def classify_complaint(
    title: str | None,
    description: str,
    image_evidence: str | None = None,
    client: GeminiClient = gemini_client,
) -> ClassificationOutput:
    """Classify a complaint into one of the 5 approved categories."""
    prompt = build_classification_prompt(title=title, description=description, image_evidence=image_evidence)
    result = client.generate_structured(
        system_instruction=SYSTEM_GUARDRAIL,
        prompt=prompt,
        schema=ClassificationOutput,
    )
    needs_review = result.needs_human_review or (result.confidence < REVIEW_CONFIDENCE_THRESHOLD)
    return result.model_copy(
        update={
            "needs_human_review": needs_review,
            "model_identifier": settings.gemini_model,
            "analysis_timestamp": datetime.now(timezone.utc),
        }
    )
