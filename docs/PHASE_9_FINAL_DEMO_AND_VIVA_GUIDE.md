# CivicFix AI — Phase 9 Final Demo & Viva Guide (8–12 Minutes)

**Presentation File:** `deliverables/CivicFix_AI_Final_Presentation.pptx` (15 slides)

---

## Slide-by-Slide Timing & Talking Points
- **Slides 1–4 (2.0 min):** Title, Problem Statement, Objectives/Scope (Peshawar demo, no official municipal integration), Existing vs. Proposed System.
- **Slides 5–7 (2.5 min):** System Architecture, Technology Stack, and 11-Entity Database Design (`Geography(Point, 4326)` + GiST).
- **Slides 8–11 (3.0 min):** Gemini Classification & Neutral Summarization, Hybrid 250m + Embedding Duplicate Detection (never auto-merged), Deterministic Priority (`v1.0`, 0–100), and 4-Role RBAC + Security.
- **Slides 12–15 (2.5 min):** Testing Results (`22/22` pytest passed), Honest Limitations, Future Enhancements, Conclusion.

## Live Demonstration & Backup Procedure
- **If Live Stack is Provisioned:** Walk through Citizen Report (`/citizen/report`) -> Officer AI/Duplicate Review (`/authority/complaints/:id`) -> Field Staff Progress (`/authority/resolutions`) -> Officer Resolution.
- **Backup Procedure (Offline / No Gemini Key):** Run `.\.venv\Scripts\python.exe -m pytest -v` in `apps/api/` to show `22/22` passing tests (explicitly stating that Gemini is mocked and SQLite is used for unit/E2E testing), and show FastAPI OpenAPI `/docs` (`uvicorn app.main:app`).

## Difficult Examiner Questions (Honest Answers)
- *"Why separate priority scoring from Gemini?"* — Deterministic rules (`v1.0`) are explainable, auditable, and work even when the LLM API is offline.
- *"Did you test PostGIS live?"* — No; offline Alembic SQL (`CREATE EXTENSION postgis`, GiST index) is verified, while local automated tests used SQLite Haversine fallback.
- *"Is AI accuracy measured on real complaints?"* — Not yet; live Gemini evaluation requires `GEMINI_API_KEY`.
