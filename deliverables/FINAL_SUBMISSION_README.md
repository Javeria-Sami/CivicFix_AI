# CivicFix AI — Final Academic Submission README

**Project Title:** CivicFix AI: An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System  
**Institution:** Institute of Management Sciences (IMSciences), Peshawar — Department of Computer Science (`Computer Science`)  
**Submitted By:** Javeria Sami (`230301409`) | **Supervisor:** Maimoona Khilji | **Submission Date:** 28 December 2026  
**Demonstration Scope:** Peshawar, Khyber Pakhtunkhwa, Pakistan *(academic demonstration system; no official municipal integration is claimed)*.

---

## 1. Package Contents
- `apps/api/` — FastAPI backend (`/api/v1`), SQLAlchemy 2.x models, Alembic migrations (`0001`, `0002`, `0003`), modular AI pipeline (`app/ai/`), storage adapters (`local` & `supabase`), and `25` automated `pytest` tests.
- `apps/web/` — 22-screen React 18 + TypeScript + Vite SPA (React Router `7.18.8`, Zod `4.6.7`, `@hookform/resolvers` `7.0.29`, Leaflet, TanStack Query) + `tests/forms.test.ts` (`4` unit tests) + `vercel.json`.
- `deliverables/` — `CivicFix_AI_Final_Project_Report.pdf` (8 pages), `CivicFix_AI_Final_Presentation.pptx` (15 slides), `CivicFix_AI_User_Guide.pdf` (2 pages), `PRESENTATION_SLIDES_SOURCE.md`, `SUBMISSION_CHECKLIST.md`, `evidence/frontend/screenshots/` (16 PNGs).
- `docs/` — SRS, Architecture, DB, API, AI, UI/UX, Security, `USER_GUIDE.md`, `DEVELOPER_SETUP_GUIDE.md`, `FINAL_PROJECT_REPORT.md`, `USER_INFORMATION_REQUIRED.md`, `PHASE_17_DEFENSE_RUNBOOK.md`, and Phase 0–17 reports.

## 2. How to Run Locally
1. **Backend (`apps/api`):**
   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
2. **Frontend (`apps/web`, requires Node.js LTS `v20+` / `v22.12.0`):**
   ```powershell
   npm run dev -- --host 127.0.0.1 --port 5173
   ```
3. **Local Demo Accounts:** Seeded via `apps/api/app/db/seed_demo.py` using `@civicfix.example` addresses for local demonstration only (passwords are not printed in public documentation).

## 3. How to Run Tests
- **Backend:** `.\.venv\Scripts\python.exe -m pytest -v` (`25` tests: SQLite + mocked Gemini + mocked Supabase)
- **Migrations (Offline SQL):** `.\.venv\Scripts\alembic.exe upgrade head --sql`
- **Frontend:** `npm ci`, `npm run typecheck`, `npm test` (`4` unit tests), `npm run build`, `npm audit` (`0` vulnerabilities)

## 4. Known Limitations & Unconfigured External Services
- **PostgreSQL 16 + PostGIS 3.4:** Not installed on host (`psql`/`docker` missing); verified via SQLite tests and offline Alembic SQL.
- **Google Gemini API:** `GEMINI_API_KEY` not configured (`AI_ENABLED=false` graceful fallback verified).
- **Supabase Storage & Cloud Deployment (Vercel/Render):** Configuration manifests verified; live buckets and public deployment require external credentials.
- **Academic Info Still Required:** See `docs/USER_INFORMATION_REQUIRED.md` for university, department, student, and supervisor placeholders.
