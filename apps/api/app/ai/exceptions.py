from __future__ import annotations


class AIError(Exception):
    """Base exception for AI subsystem."""


class AIUnavailableError(AIError):
    """Raised when AI is disabled or credentials are missing."""


class AIProviderTimeoutError(AIError):
    """Raised when Gemini API times out."""


class AIProviderError(AIError):
    """Raised when Gemini API returns an error or rate limit."""


class AIResponseValidationError(AIError):
    """Raised when model output fails Pydantic schema validation."""
