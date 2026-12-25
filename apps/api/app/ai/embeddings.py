from __future__ import annotations

import math
from app.ai.client import GeminiClient, gemini_client
from app.ai.exceptions import AIResponseValidationError


def generate_complaint_embedding(text: str, client: GeminiClient = gemini_client) -> list[float]:
    """Generate and validate a normalized text embedding vector."""
    vec = client.embed_text(text)
    if not vec or len(vec) < 8:
        raise AIResponseValidationError("Embedding vector dimensions are invalid.")
    if any(math.isnan(x) or math.isinf(x) for x in vec):
        raise AIResponseValidationError("Embedding vector contains non-finite values.")
    return vec


def cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    """Compute cosine similarity in [-1.0, 1.0] safely."""
    if not vec_a or not vec_b or len(vec_a) != len(vec_b):
        return 0.0
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    sim = dot / (norm_a * norm_b)
    return max(-1.0, min(1.0, sim))
