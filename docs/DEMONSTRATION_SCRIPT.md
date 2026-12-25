# CivicFix AI — Demonstration Script (8–12 Minutes)

**Environment Note:** If running on a machine without `GEMINI_API_KEY` or `Node.js`, present the architecture, OpenAPI `/docs`, and live `pytest` execution (`22/22` passed) honestly, and state explicitly that live Gemini inference is disabled in the local environment.

---

## Part 1 — Introduction (1.5 min)
- Introduce CivicFix AI's title, Peshawar demonstration scope, and the 4-role model (`Citizen`, `Field Staff`, `Complaint Officer`, `Authority Administrator`).
- Emphasize human-in-the-loop AI: AI advises, humans decide.

## Part 2 — Citizen Experience (2.5 min)
- Show Landing Page (`/`) -> Register (`/register`) -> 5-step Report a Problem (`/citizen/report`): Category -> Description -> Optional Photo -> Leaflet Map Pin -> Review & Submit.
- Show generated `CFX-YYYY-XXXXXX` tracking code and My Complaints (`/citizen/complaints`) + Public Tracking (`/track/:code`).

## Part 3 — AI Intelligence (2.5 min)
- Explain `app/ai/` pipeline:
  1. Image understanding (`image_analysis.py`) with strict anti-inference guardrails.
  2. Classification (`classification.py`) & neutral summarization (`summarization.py`).
  3. Embeddings (`embeddings.py`) + 250m PostGIS `ST_DWithin` hybrid duplicate detection (`duplicate_detection.py`).
  4. Deterministic 0–100 priority scoring (`priority.py`, `v1.0`) independent of Gemini availability.
- *(If offline/no key: run `.\.venv\Scripts\python.exe -m pytest -v` and show `test_full_mocked_ai_pipeline_duplicates_and_rbac` and `test_ai_timeout_preserves_complaint_and_override_is_respected`.)*

## Part 4 — Authority Experience (2.5 min)
- Show Authority Dashboard (`/authority/dashboard`), Complaint Detail (`/authority/complaints/:id`), Duplicate Review (`Confirm`/`Dismiss`), Priority Override, Staff Assignment, Field Staff `in_progress` + evidence upload, and Officer `resolved` verification.

## Part 5 — Technical Architecture & Security (1.5 min)
- Summarize FastAPI + SQLAlchemy 2.x + Alembic (`0001`, `0002`), Argon2id + HS256 JWT + RBAC, Pillow magic-byte validation, and `SYSTEM_GUARDRAIL` prompt-injection defense.

## Part 6 — Conclusion & Limitations (1 min)
- Summarize verified implementation (`22/22` pytest passed) and honest remaining prerequisites (Node.js build, live PostGIS, live Gemini key, cloud deployment).
