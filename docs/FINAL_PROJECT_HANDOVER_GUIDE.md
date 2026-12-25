# CivicFix AI — Final Project Handover Guide

## 1. Project Introduction
CivicFix AI is an academic multimodal community complaint classification, prioritization, and resolution management platform using Peshawar, Khyber Pakhtunkhwa as its demonstration geography.

## 2. Technology Stack
- **Frontend (`apps/web/`):** React `18.3.1`, TypeScript `5.9.3`, Vite `6.4.6`, Tailwind CSS `3.4.16`, React Router `7.18.8`, Zod `4.6.7`, `@hookform/resolvers` `7.0.29`, React Hook Form `7.94.0`, TanStack Query `5.62.0`, Leaflet `1.9.4`.
- **Backend (`apps/api/`):** Python `3.13.15`, FastAPI, Pydantic v2, SQLAlchemy `2.x`, Alembic, GeoAlchemy2, Argon2id (`argon2-cffi`), PyJWT, Pillow, `google-genai`.
- **Database & Storage:** PostgreSQL 16 + PostGIS 3.4 (`infra/docker-compose.yml`); Local filesystem or private Supabase Storage.

## 3. Repository Structure
- `apps/api/` — FastAPI backend, ORM models, Alembic migrations, AI module (`app/ai/`), tests (`tests/`).
- `apps/web/` — 22-screen React SPA (`src/`), schema tests (`tests/`), `vercel.json`.
- `docs/` — Technical specifications, diagrams (`docs/diagrams/`), guides, Phase 0–21 reports.
- `deliverables/` — PDFs, PPTX, `FINAL_SUBMISSION_README.md`, `SUBMISSION_CHECKLIST.md`, `evidence/`.

## 4. Application Architecture
3-tier architecture: React SPA (`apps/web`) communicates over JSON/HTTPS (`/api/v1`) with FastAPI (`apps/api`), which enforces RBAC, persists relational/spatial data, validates/stores private images, and invokes Google Gemini exclusively server-side.

## 5. Backend Setup (`apps/api`)
```powershell
cd d:\Projects\CivicFix_AI_Starter_Project\CivicFix_AI\apps\api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

## 6. Frontend Setup (`apps/web`)
Requires Node.js LTS (`v20.x` or `v22.12.0`+):
```powershell
cd d:\Projects\CivicFix_AI_Starter_Project\CivicFix_AI\apps\web
npm ci
```

## 7. Environment Configuration
Copy `.env.example` to `.env` at the repository root and configure `DATABASE_URL`, `JWT_SECRET_KEY`, `CORS_ORIGINS`, `STORAGE_PROVIDER`, and optional `AI_ENABLED` / `GEMINI_API_KEY`. Never commit `.env`.

## 8. Database Setup
Start PostgreSQL 16 + PostGIS 3.4 via Docker:
```powershell
docker compose -f infra/docker-compose.yml up -d db
```

## 9. Running Migrations
```powershell
cd d:\Projects\CivicFix_AI_Starter_Project\CivicFix_AI\apps\api
.\.venv\Scripts\alembic.exe upgrade head
```
*(Offline DDL verification: `.\.venv\Scripts\alembic.exe upgrade head --sql`)*

## 10. Demo Data Setup (Development Only)
```powershell
.\.venv\Scripts\python.exe -c "from app.db.session import get_session_factory; from app.db.seed_demo import seed_demo_data; db = get_session_factory()(); seed_demo_data(db)"
```

## 11. Starting the Application
- **Backend:** `.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000`
- **Frontend:** `npm run dev -- --host 127.0.0.1 --port 5173`

## 12. Running Backend Tests
```powershell
cd d:\Projects\CivicFix_AI_Starter_Project\CivicFix_AI\apps\api
.\.venv\Scripts\python.exe -m pytest -v
```

## 13. Running Frontend Tests
```powershell
cd d:\Projects\CivicFix_AI_Starter_Project\CivicFix_AI\apps\web
npm run typecheck
npm test
npm audit
```

## 14. Production Build
```powershell
cd d:\Projects\CivicFix_AI_Starter_Project\CivicFix_AI\apps\web
npm run build
```

## 15. AI Configuration
Set `AI_ENABLED=true` and `GEMINI_API_KEY=<server-key>` in backend `.env` to enable live Gemini (`gemini-2.5-flash`, `text-embedding-004`). When `AI_ENABLED=false`, complaints save with `ai_status="unavailable"` and deterministic `0–100` priority (`v1.0`) still runs.

## 16. Storage Configuration
- `STORAGE_PROVIDER=local` uses `STORAGE_LOCAL_DIR=./uploads`.
- `STORAGE_PROVIDER=supabase` requires `SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET`, and `SUPABASE_SERVICE_ROLE_KEY` (validated at startup in `APP_ENV=production`).

## 17. Deployment Considerations
- **Vercel:** Root `apps/web`, build `npm run build`, output `dist`, SPA rewrite in `apps/web/vercel.json`, public `VITE_API_BASE_URL`.
- **Render:** Configured in `render.yaml` (`rootDir: apps/api`, `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`, `/health` check).

## 18. Troubleshooting
- If `uvicorn` fails with CORS parsing errors, ensure `CORS_ORIGINS` is comma-separated or JSON array (`NoDecode` in `settings.py`).
- If `APP_ENV=production` fails on startup, verify `JWT_SECRET_KEY` (>= 32 chars), non-dev `DATABASE_URL`, and Supabase vars when `STORAGE_PROVIDER=supabase`.

## 19. Known Limitations
- Live PostgreSQL/PostGIS, live Gemini API, live Supabase Storage, and Vercel/Render public deployment remain unverified on this host (`psql`/`docker`/API keys unprovisioned).
- No official municipal integration exists.

## 20. Academic Handover Information
- **Institution:** Institute of Management Sciences (IMSciences), Peshawar — Department of Computer Science (`Computer Science`)
- **Student:** Javeria Sami (`230301409`) | **Supervisor:** Maimoona Khilji | **Submission Date:** 28 December 2026
- **Pending:** Official IMSciences declaration format/signatures and optional logo (`docs/USER_INFORMATION_REQUIRED.md`).
