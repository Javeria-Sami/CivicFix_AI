# CivicFix AI — AI Failure Handling & Safeguards

**Version:** 1.0 (Phase 5)  
**Date:** 2026-12-25

---

## 1. Non-Blocking Complaint Persistence
`complaint_service.create_complaint()` commits the citizen's complaint **before** calling `run_ai_pipeline_for_complaint()`. If Gemini is disabled, times out, hits rate limits, or returns invalid JSON:
- The complaint remains safely persisted (`status = submitted`).
- Deterministic priority scoring (`priority.py`) still executes and computes a baseline priority.
- `ai_status` is set to `unavailable` (missing key/disabled) or `failed` (timeout/validation/provider error), with a sanitized `error_message` stored in `ai_analyses`.
- Officers can re-run analysis later via `POST /api/v1/complaints/{id}/ai/reanalyze`.

## 2. Safeguards
- **Prompt Injection Defense:** Citizen title/description/address are explicitly tagged as untrusted data inside `SYSTEM_GUARDRAIL`.
- **No Autonomous Decisions:** AI never merges duplicates, rejects complaints, or overwrites an officer's `priority_overridden` decision.
- **Citizen Privacy:** `GET /complaints/{id}/ai` for `citizen` returns `CitizenAISummaryOut` only, hiding internal prompts, embeddings, and provider error strings.
