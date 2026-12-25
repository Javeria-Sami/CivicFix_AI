# Phase 19 — Defense Readiness Audit (IMSciences Peshawar)

**Project:** CivicFix AI: An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System  
**Presenter:** Javeria Sami (`230301409`) | **Supervisor:** Maimoona Khilji | **Submission Date:** 28 December 2026

---

## A. 10-Minute Presentation Structure
1. **0:00–1:30 (Slides 1–4):** Title, Peshawar demonstration context, manual complaint triage problems, objectives, and human-in-the-loop solution.
2. **1:30–3:30 (Slides 5–8):** Citizen 5-step reporting, 4-role RBAC + 6-state lifecycle, 3-tier architecture, and 11-entity PostgreSQL/PostGIS schema.
3. **3:30–6:00 (Slides 9–11):** Server-side Gemini classification/summarization/image evidence, 250m + cosine duplicate detection, deterministic `0–100` priority scoring (`v1.0`).
4. **6:00–8:30 (Slides 12–13 + Live Demo):** UI/UX walkthrough (Citizen, Officer, Field Staff, Notifications), `25/25` backend + `4/4` frontend tests, `0` npm vulnerabilities.
5. **8:30–10:00 (Slides 14–15):** Honest external limitations, future enhancements (Urdu/Pashto, live PostGIS/Gemini/cloud), and Q&A.

## B. Practical Live Demonstration Sequence
1. Start local FastAPI (`uvicorn app.main:app --host 127.0.0.1 --port 8000`) and Vite (`npm run dev -- --host 127.0.0.1 --port 5173`).
2. Citizen login (`/login`) → Submit 5-step complaint with photo + map pin (`/citizen/report`) → Tracking code `CFX-YYYY-XXXXXX`.
3. Officer login (`/authority/login`) → Inspect AI panel & deterministic priority (`/authority/complaints/:id`) → Assign Field Staff.
4. Field Staff login → Open `/authority/resolutions` → Mark `in_progress` + upload evidence → Officer marks `resolved`.
5. Citizen/Staff Notifications (`/citizen/notifications`, `/authority/notifications`) → Live unread badge + `Mark Read`.
6. Admin Analytics (`/authority/analytics`) + `pytest -v` (`25/25` passed) & `npm test` (`4/4` passed).

## C. Major Module Summary
- **Frontend (`apps/web/`):** React 18, TypeScript, Vite, Tailwind CSS, React Router `7.18.8`, Zod `4.6.7`, TanStack Query, Leaflet (22 screens).
- **Backend (`apps/api/app/`):** FastAPI `/api/v1`, SQLAlchemy 2.x, Alembic (`0001`–`0003`), Argon2id + HS256 JWT, RBAC, Pillow image validation, private storage (`local`/`supabase`).
- **AI Layer (`apps/api/app/ai/`):** Server-side `google-genai` client, classification, neutral summary, image evidence, embeddings, hybrid duplicate detector, deterministic `v1.0` priority scorer.

## D & E. Expected Examiner Questions & Grounded Answers
1. **Why was CivicFix AI developed?** To replace fragmented, untrackable complaint reporting with a structured citizen portal and AI-assisted municipal triage dashboard.
2. **What problem does it solve?** Intake fragmentation, missing tracking codes, duplicate report overload, and opaque urgency prioritization.
3. **What is multimodal input?** Combined citizen text (title + description), optional JPEG/PNG/WebP photograph (`<= 5 MB`), and geographic coordinates (`latitude`/`longitude`).
4. **How does AI classification work?** Server-side Gemini (`gemini-2.5-flash`) classifies into 5 approved categories using Pydantic-validated JSON; confidence `< 0.75` sets `needs_human_review=True`.
5. **How is complaint priority calculated?** Deterministic `0–100` scoring (`v1.0`) summing category weight (`0–25`), safety keywords (`0–30`), nearby duplicates (`0–20`), visual evidence (`0–10`), and unresolved age (`0–15`) into Low/Medium/High/Critical bands—independent of Gemini availability.
6. **How does duplicate detection work?** 250m spatial filtering (`ST_DWithin` on PostgreSQL/PostGIS; Haversine fallback in SQLite tests) over a 30-day window + `text-embedding-004` cosine similarity (`>= 0.70`), producing `strong` or `possible` candidates (`pending_review`).
7. **Why is human review necessary?** Probabilistic AI can misclassify or misread edge cases; therefore AI never changes complaint status or auto-merges duplicates—officers retain final authority.
8. **What is RBAC?** Role-Based Access Control across 4 roles (`citizen`, `field_staff`, `complaint_officer`, `authority_admin`) enforced on every API route plus object-level ownership checks.
9. **Why was PostgreSQL/PostGIS selected?** Native `Geography(Point, 4326)` with `ix_complaints_location_geog` GiST indexing enables accurate metric radius queries (`ST_DWithin`) alongside relational ACID integrity.
10. **How does complaint assignment work?** Officers/Admins assign active `field_staff` via `POST /api/v1/complaints/{id}/assign`, transitioning status to `assigned` and staging notifications for both the assignee and citizen.
11. **How are notifications handled?** Transaction-staged in `notifications` (`0003_notifications_metadata`) on lifecycle events and exposed via 4 per-user isolated `/api/v1/notifications*` endpoints (`403` on cross-user access).
12. **What security measures were implemented?** Argon2id password hashing, HS256 JWTs, strict RBAC/ownership checks, Pillow magic-byte validation, server-only `GEMINI_API_KEY`, prompt-injection guardrails, production `/docs` disablement, and `0` npm vulnerabilities.
13. **How was the system tested?** `25/25` backend `pytest` (SQLite + mocked Gemini/Supabase), `4/4` frontend unit tests, `tsc --noEmit` + `vite build`, offline Alembic SQL, and real Chrome Playwright walkthrough across 4 responsive viewports (`0` console errors, `0` HTTP 500s).
14. **What are the current limitations?** Live PostgreSQL/PostGIS, live Gemini API, live Supabase Storage, and cloud deployment are not verified on this host (`psql`/`docker`/API keys unprovisioned); Peshawar is a demonstration geography with no live municipal integration.
15. **What would be improved in a future version?** Provision live PostGIS/Gemini/Supabase/Vercel/Render, add Urdu/Pashto localization, email/SMS alerts, and real municipal workflow integration.

## F. Honest Limitations & Fallback Explanations
- If `GEMINI_API_KEY` is absent, demonstrate `AI_ENABLED=false` graceful fallback (`ai_status="unavailable"`) and deterministic priority scoring; show mocked AI tests in `pytest -v`.
- If `psql`/`docker` is absent, explain SQLite local demo mode + verified offline Alembic PostgreSQL/PostGIS SQL (`0001`–`0003`).

## G. Pre-Defense Student Preparation Checklist
1. Insert official IMSciences declaration/signatures (and optional logo if required) into `docs/FINAL_PROJECT_REPORT.md` before printing.
2. Verify local FastAPI + Vite startup 15 minutes before defense using `docs/PHASE_17_DEFENSE_RUNBOOK.md`.
3. Keep `deliverables/CivicFix_AI_Final_Presentation.pptx` and `deliverables/evidence/frontend/screenshots/` open as offline backup.
