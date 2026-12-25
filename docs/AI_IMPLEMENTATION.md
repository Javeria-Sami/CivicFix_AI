# CivicFix AI — AI Implementation Architecture

**Version:** 1.0 (Phase 5)  
**Date:** 2026-12-25  
**Package:** `apps/api/app/ai/`

---

## 1. Modular Design
- `client.py`: Server-side `GeminiClient` using `google-genai` (`1.75.0`), enforcing structured JSON (`response_schema`), temperature `0.1`, request timeouts, and bounded exponential backoff retries.
- `prompts.py`: Anti-prompt-injection system guardrails treating all citizen text and image inputs as untrusted data.
- `schemas.py`: Strict Pydantic v2 contracts (`ClassificationOutput`, `SummarizationOutput`, `ImageAnalysisOutput`, `PriorityResult`, `AIAnalysisOut`, `CitizenAISummaryOut`, `DuplicateMatchOut`).
- `classification.py`: Classifies complaints into the 5 approved categories (`road_damage`, `garbage_accumulation`, `water_leakage`, `drainage_sewerage`, `damaged_streetlights`), forcing `needs_human_review=True` when `confidence < 0.75`.
- `summarization.py`: Generates neutral 1–2 sentence staff summaries without inventing facts or overwriting `complaint.description`.
- `image_analysis.py`: Validates JPEG/PNG/WebP (`<= 5 MB`) and extracts visible evidence while prohibiting identity inference or hidden-cause claims.
- `embeddings.py`: Generates text embeddings via `text-embedding-004` with NaN/Inf/dimension validation and cosine similarity.
- `duplicate_detection.py`: Hybrid detector using PostGIS `ST_DWithin` (250m) on PostgreSQL (and Haversine fallback in SQLite unit tests) + cosine similarity (`>= 0.70` `possible`; `<= 75m` & `>= 0.82` & same category `strong`). Never auto-merges.
- `priority.py`: Deterministic 0–100 ruleset (`RULESET_VERSION = "v1.0"`) independent of Gemini availability.
- `pipeline.py`: Controlled lifecycle (`pending` -> `processing` -> `completed` / `unavailable` / `failed`) with versioned `ai_analyses` rows (`is_latest`).
