from __future__ import annotations

from app.ai.client import GeminiClient, gemini_client
from app.ai.prompts import SYSTEM_GUARDRAIL, build_summarization_prompt
from app.ai.schemas import SummarizationOutput


def summarize_complaint(
    title: str | None,
    description: str,
    address_text: str | None = None,
    client: GeminiClient = gemini_client,
) -> SummarizationOutput:
    """Generate a neutral 1-2 sentence summary without inventing facts."""
    prompt = build_summarization_prompt(
        title=title,
        description=description,
        address_text=address_text,
    )
    return client.generate_structured(
        system_instruction=SYSTEM_GUARDRAIL,
        prompt=prompt,
        schema=SummarizationOutput,
    )
