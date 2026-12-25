# CivicFix AI — README for Examiner (Phase 8 Updated)

**Project Title:** CivicFix AI: An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System  
**Demonstration Geography:** Peshawar, Khyber Pakhtunkhwa, Pakistan

---

## 1. Project Purpose & Stack
CivicFix AI enables citizens to submit municipal maintenance complaints (text, optional photo `<= 5 MB`, map pin) and allows municipal staff to review AI recommendations, detect potential duplicates, assign field teams, and track resolution.
- **Frontend (`apps/web/`):** React 18, TypeScript, Vite, Tailwind CSS, Lucide React, React Router, TanStack Query, React Hook Form, Zod, Leaflet
- **Backend (`apps/api/`):** Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2.x, Alembic, GeoAlchemy2, Argon2id (`argon2-cffi`), PyJWT, `google-genai`
- **Database & Storage:** PostgreSQL 16 + PostGIS 3.4; Private Local / Supabase Storage
- **AI:** Server-side Google Gemini (`gemini-2.5-flash`, `text-embedding-004`) + deterministic 0–100 priority engine (`v1.0`)

## 2. Folder Structure
- `apps/api/` — FastAPI backend, 11 SQLAlchemy models, Alembic migrations (`0001`, `0002`), `app/ai/`, and 22 `pytest` cases.
- `apps/web/` — 22-screen React/TypeScript SPA (`vercel.json` included).
- `docs/` — SRS, Architecture, DB, API, AI, UI/UX, Security, Developer & User Guides, 29-section Final Report, and 8 Mermaid diagrams (`docs/diagrams/`).
- `deliverables/` — Generated PDFs (`CivicFix_AI_Final_Project_Report.pdf`, `CivicFix_AI_User_Guide.pdf`), PowerPoint (`CivicFix_AI_Final_Presentation.pptx`), Examiner README, Checklist, and `evidence/`.

## 3. Setup, Offline Functionality & Test Commands
- **Backend (Verified on this host):**
  ```powershell
  cd apps/api
  .\.venv\Scripts\python.exe -m pytest -v
  ```
  *(Runs 22 tests offline against in-memory SQLite + temporary local storage + mocked Gemini.)*
- **Frontend (Requires Node.js LTS >= 20):**
  ```powershell
  cd apps/web
  npm install
  npm run dev
  ```
- **Database & External Services:** Live PostgreSQL 16 + PostGIS 3.4 (`alembic upgrade head`), `GEMINI_API_KEY` (`AI_ENABLED=true`), and Supabase Storage credentials are required for live cloud execution (see `docs/PRODUCTION_ENVIRONMENT_CONFIGURATION.md`).

## 4. Known Limitations
- **Not Live-Deployed:** Cloud hosting (Vercel/Render) is configured via manifests, not deployed.
- **Host Tooling Gaps:** Node.js/npm missing on current host (frontend build & browser screenshots not run); live PostGIS and live Gemini API evaluation pending credentials.
- **Outstanding Endpoint:** `/api/v1/notifications` REST endpoint not yet implemented.
