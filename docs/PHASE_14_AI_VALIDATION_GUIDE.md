# Phase 14 — AI Validation Guide (Google Gemini)

**Current Status:** Implemented & Mock-tested (`AI_ENABLED=false`, `GEMINI_API_KEY` unset).

## Controlled Live-Validation Procedure
1. Set `AI_ENABLED=true` and `GEMINI_API_KEY=<server-side-key>` in `apps/api/.env` (never in `apps/web`).
2. Start FastAPI (`uvicorn app.main:app`) and submit 1–2 synthetic Peshawar complaints (with and without a non-sensitive test image).
3. Verify `GET /api/v1/complaints/{id}/ai`:
   - `predicted_category` is one of the 5 approved slugs.
   - `summary`, `image_analysis_data`, and `embedding_vector` validate against Pydantic schemas.
   - `priority` remains governed by deterministic `ruleset_version = "v1.0"`.
   - Any duplicate candidates remain `pending_review` until human review.
4. Test `AI_ENABLED=false` and timeout fallback to confirm complaint submission still succeeds with `ai_status = "unavailable"`/`"failed"`.
