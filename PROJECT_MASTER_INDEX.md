# CivicFix AI — Project Master Index

**Official Title:** CivicFix AI: An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System  
**Start Here (Recommended Reading Order for Javeria Sami):**
1. `docs/PHASE_20_ONE_PAGE_DEFENSE_CHEAT_SHEET.md` — 2-minute high-level revision.
2. `docs/PHASE_20_STUDENT_PROJECT_LEARNING_GUIDE.md` — Plain-language walkthrough of the whole project.
3. `docs/PHASE_20_PRESENTATION_SPEAKING_NOTES.md` — 10-minute slide-by-slide defense script.
4. `docs/PHASE_20_LIVE_DEMONSTRATION_GUIDE.md` — Step-by-step live demo rehearsal.
5. `docs/FINAL_PROJECT_HANDOVER_GUIDE.md` — Complete technical setup & handover manual.

---

## A. Project Overview
- `README.md` — Repository introduction and quickstart.
- `docs/PROJECT_STATUS.md` — Current verified project status.
- `docs/PROJECT_TRACKER.md` — Phase-by-phase milestone tracker (Phases 0–21).
- `docs/SRS.md` — Software Requirements Specification.

## B. Academic Information
- `docs/USER_INFORMATION_REQUIRED.md` — Supplied IMSciences Peshawar metadata (`Javeria Sami`, `230301409`, Supervisor `Maimoona Khilji`, `28 December 2026`) & pending declaration/logo items.
- `docs/PHASE_18_ACADEMIC_INTEGRATION_REPORT.md` — Academic integration verification.

## C. Application Source Code
- `apps/api/app/main.py` — FastAPI application entry point & production `/docs` guard.
- `apps/api/app/settings.py` — Pydantic Settings & production secret guardrails.
- `apps/api/app/api/v1/router.py` — Central `/api/v1` router.
- `apps/web/src/App.tsx` — 22-screen React Router v7 application routes.
- `apps/web/src/lib/apiClient.ts` — Centralized HTTP client (`VITE_API_BASE_URL`).

## D. Backend Documentation
- `docs/BACKEND_IMPLEMENTATION.md` — FastAPI layered architecture.
- `docs/API_REFERENCE.md` — Complete `/api/v1` endpoint reference (including Notifications).
- `docs/AUTHENTICATION_AND_SECURITY.md` — Argon2id, HS256 JWT, RBAC & ownership controls.
- `docs/PHASE_20_BACKEND_DATABASE_DEFENSE.md` — Defense-focused backend & DB summary.

## E. Frontend Documentation
- `docs/DESIGN_SYSTEM.md` & `docs/SCREEN_INVENTORY.md` — Official palette & 22 approved screens.
- `docs/FRONTEND_IMPLEMENTATION.md` & `docs/FRONTEND_API_INTEGRATION.md` — React/TS/Tailwind/Leaflet integration.
- `docs/PHASE_15_REACT_ROUTER_MIGRATION.md` & `docs/PHASE_15_ZOD_MIGRATION.md` — React Router v7 & Zod v4 migration (`0` npm advisories).

## F. Database and Migrations
- `docs/DATABASE_DESIGN.md` & `docs/DATABASE_IMPLEMENTATION.md` — 11-entity PostgreSQL 16 + PostGIS 3.4 schema.
- `apps/api/alembic/versions/0001_initial_schema.py` — Core 11 tables + `ix_complaints_location_geog` GiST index.
- `apps/api/alembic/versions/0002_ai_analysis_metadata.py` — AI metadata columns.
- `apps/api/alembic/versions/0003_notifications_metadata.py` — Notification `notification_type` & `read_at`.

## G. AI Implementation
- `apps/api/app/ai/` — `client.py`, `classification.py`, `summarization.py`, `image_analysis.py`, `embeddings.py`, `duplicate_detection.py`, `priority.py`, `pipeline.py`, `evaluation.py`.
- `docs/AI_SYSTEM_SPECIFICATION.md` & `docs/AI_IMPLEMENTATION.md` — Multimodal AI & deterministic `v1.0` priority design.
- `docs/PHASE_20_AI_DEFENSE_GUIDE.md` — Defense guide for AI thresholds & fallback.

## H. Testing and Quality Assurance
- `apps/api/tests/` — `25` passing backend/integration/unit/security `pytest` tests.
- `apps/web/tests/forms.test.ts` — `4` passing Zod v4 form schema unit tests.
- `deliverables/evidence/frontend/screenshots/` — `16` verified Google Chrome Playwright screenshots.
- `docs/PHASE_16_EVIDENCE_AUDIT.md` & `docs/PHASE_18_FINAL_RELEASE_REPORT.md` — Regression & browser verification evidence.

## I. Final Academic Deliverables
- `docs/FINAL_PROJECT_REPORT.md` & `deliverables/CivicFix_AI_Final_Project_Report.pdf` (`8` pages).
- `deliverables/PRESENTATION_SLIDES_SOURCE.md` & `deliverables/CivicFix_AI_Final_Presentation.pptx` (`15` slides).
- `docs/USER_GUIDE.md` & `deliverables/CivicFix_AI_User_Guide.pdf` (`2` pages).
- `docs/DEVELOPER_SETUP_GUIDE.md` & `deliverables/FINAL_SUBMISSION_README.md`.

## J. Defense Preparation
- `docs/PHASE_20_STUDENT_PROJECT_LEARNING_GUIDE.md`
- `docs/PHASE_20_PRESENTATION_SPEAKING_NOTES.md`
- `docs/PHASE_20_TECHNICAL_CONCEPTS.md`
- `docs/PHASE_20_AI_DEFENSE_GUIDE.md`
- `docs/PHASE_20_BACKEND_DATABASE_DEFENSE.md`
- `docs/PHASE_20_VIVA_QUESTION_BANK.md` (`60` Q&As)
- `docs/PHASE_20_LIVE_DEMONSTRATION_GUIDE.md` (`17` steps)
- `docs/PHASE_20_ONE_PAGE_DEFENSE_CHEAT_SHEET.md`
- `docs/PHASE_20_FINAL_STUDENT_PREPARATION_CHECKLIST.md`
- `docs/PHASE_19_DEFENSE_READINESS_AUDIT.md` & `docs/PHASE_17_DEFENSE_RUNBOOK.md`

## K. Historical Phase Reports
- `docs/PHASE_COMPLETION_REPORTS/` (Phases 0–7) & `docs/PHASE_13_*.md` through `docs/PHASE_21_FINAL_PROJECT_CLOSURE_REPORT.md`.

## L. Deployment and Environment Setup
- `.env.example`, `infra/docker-compose.yml`, `apps/web/vercel.json`, `render.yaml`.
- `docs/FINAL_PROJECT_HANDOVER_GUIDE.md` & `docs/PHASE_14_VERCEL_RENDER_HANDOVER.md`.

## M. Known Limitations
- Live PostgreSQL 16 + PostGIS 3.4, live `GEMINI_API_KEY`, live Supabase Storage, and live Vercel/Render public deployment are unprovisioned on this host; Peshawar is an academic demonstration geography with no live municipal integration.

## N. Final Submission Checklist
- `deliverables/SUBMISSION_CHECKLIST.md` — Sectioned A–H final gate checklist.
