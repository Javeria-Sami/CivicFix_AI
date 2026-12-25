from __future__ import annotations

import time
from typing import Type, TypeVar
from pydantic import BaseModel, ValidationError
from google import genai
from google.genai import types

from app.ai.exceptions import (
    AIProviderError,
    AIProviderTimeoutError,
    AIResponseValidationError,
    AIUnavailableError,
)
from app.core.logging import get_logger
from app.settings import settings

logger = get_logger(__name__)
T = TypeVar("T", bound=BaseModel)


class GeminiClient:
    """Server-side wrapper around the official Google Gen AI Python SDK."""

    def __init__(self) -> None:
        self._client: genai.Client | None = None

    def _get_client(self) -> genai.Client:
        if not settings.is_gemini_configured:
            raise AIUnavailableError("AI processing is disabled or GEMINI_API_KEY is not configured.")
        if self._client is None:
            self._client = genai.Client(api_key=settings.gemini_api_key.strip())
        return self._client

    def generate_structured(
        self,
        system_instruction: str,
        prompt: str,
        schema: Type[T],
        image_bytes: bytes | None = None,
        image_mime: str | None = None,
    ) -> T:
        client = self._get_client()
        contents: list[object] = [prompt]
        if image_bytes and image_mime:
            contents.append(types.Part.from_bytes(data=image_bytes, mime_type=image_mime))

        last_exc: Exception | None = None
        max_attempts = max(1, settings.ai_max_retries + 1)

        for attempt in range(1, max_attempts + 1):
            try:
                response = client.models.generate_content(
                    model=settings.gemini_model,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        response_mime_type="application/json",
                        response_schema=schema,
                        temperature=0.1,
                        http_options=types.HttpOptions(timeout=settings.ai_request_timeout_seconds * 1000),
                    ),
                )
                raw_text = response.text or ""
                return schema.model_validate_json(raw_text)
            except ValidationError as exc:
                logger.warning("Gemini output failed Pydantic validation on attempt %d", attempt)
                raise AIResponseValidationError("Model returned invalid structured JSON.") from exc
            except TimeoutError as exc:
                last_exc = exc
                logger.warning("Gemini request timed out on attempt %d/%d", attempt, max_attempts)
            except Exception as exc:
                last_exc = exc
                msg = str(exc).lower()
                if "timeout" in msg or "timed out" in msg:
                    logger.warning("Gemini timeout on attempt %d/%d", attempt, max_attempts)
                else:
                    logger.warning("Gemini provider error on attempt %d/%d: %s", attempt, max_attempts, type(exc).__name__)
            if attempt < max_attempts:
                time.sleep(0.5 * attempt)

        if isinstance(last_exc, TimeoutError) or (last_exc and "timeout" in str(last_exc).lower()):
            raise AIProviderTimeoutError("Gemini API request timed out.") from last_exc
        raise AIProviderError("Gemini API request failed after bounded retries.") from last_exc

    def embed_text(self, text: str) -> list[float]:
        cleaned = text.strip()
        if not cleaned:
            raise AIResponseValidationError("Cannot generate embedding for empty text.")
        client = self._get_client()
        try:
            response = client.models.embed_content(
                model=settings.gemini_embedding_model,
                contents=cleaned,
            )
            embeddings = getattr(response, "embeddings", None) or []
            if not embeddings or not getattr(embeddings[0], "values", None):
                raise AIResponseValidationError("Embedding provider returned empty vector.")
            return [float(v) for v in embeddings[0].values]
        except AIResponseValidationError:
            raise
        except Exception as exc:
            logger.warning("Gemini embedding error: %s", type(exc).__name__)
            raise AIProviderError("Failed to generate text embedding.") from exc


gemini_client = GeminiClient()
