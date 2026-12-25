# CivicFix AI

An AI-assisted community complaint reporting and resolution management platform.

> **Current Build Status:** Phases 3 (Backend), 4 (Frontend), and 5 (AI Intelligence) implemented. Backend unit/API/AI tests pass (20/20 on SQLite with mocked Gemini responses). Live Gemini evaluation (`GEMINI_API_KEY`), live PostgreSQL+PostGIS execution, and frontend build (`Node.js LTS`) are pending environment provisioning in Phase 6.

## Stack
- **Frontend (`apps/web`):** React 18, TypeScript, Vite, Tailwind CSS, Lucide React, React Router, TanStack Query, React Hook Form, Zod, Leaflet
- **Backend (`apps/api`):** Python, FastAPI, Pydantic, SQLAlchemy 2.x, Alembic, GeoAlchemy2, Argon2id, PyJWT, `google-genai`
- **Database:** PostgreSQL 16 + PostGIS 3.4
- **AI:** Server-side Google Gemini (`gemini-2.5-flash`, `text-embedding-004`) + hybrid duplicate detection + deterministic priority scoring

## Quick Start
### Backend (`apps/api`)
```powershell
cd apps/api
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
.\.venv\Scripts\python.exe -m pytest -v
```
### Frontend (`apps/web` — Requires Node.js LTS)
```powershell
cd apps/web
npm install
npm run dev
```
