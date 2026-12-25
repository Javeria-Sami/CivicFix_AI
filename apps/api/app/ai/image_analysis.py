from __future__ import annotations

from app.ai.client import GeminiClient, gemini_client
from app.ai.exceptions import AIResponseValidationError
from app.ai.prompts import SYSTEM_GUARDRAIL, build_image_analysis_prompt
from app.ai.schemas import ImageAnalysisOutput
from app.settings import settings

SUPPORTED_IMAGE_MIMES = {"image/jpeg", "image/png", "image/webp"}


def analyze_complaint_image(
    image_bytes: bytes,
    content_type: str,
    description: str,
    client: GeminiClient = gemini_client,
) -> ImageAnalysisOutput:
    """Analyze an uploaded complaint photograph using Gemini multimodal capabilities."""
    if content_type not in SUPPORTED_IMAGE_MIMES:
        raise AIResponseValidationError(f"Unsupported image content type '{content_type}'.")
    if not image_bytes or len(image_bytes) > settings.max_upload_bytes:
        raise AIResponseValidationError("Image payload is empty or exceeds maximum upload size.")

    prompt = build_image_analysis_prompt(description=description)
    result = client.generate_structured(
        system_instruction=SYSTEM_GUARDRAIL,
        prompt=prompt,
        schema=ImageAnalysisOutput,
        image_bytes=image_bytes,
        image_mime=content_type,
    )
    needs_review = result.needs_human_review or (result.confidence < 0.75)
    return result.model_copy(update={"needs_human_review": needs_review})
