# CivicFix AI — Developer Setup Guide

**Date:** 2026-12-25

---

## 1. Prerequisites
- **Python 3.13+** (verified `3.13.15`)
- **Node.js LTS (v20.x or v22.x) + npm** *(required for `apps/web`)*
- **PostgreSQL 16 + PostGIS 3.4** (via Docker `infra/docker-compose.yml` or managed cloud Postgres)
- **Google Gemini API Key** (optional for local dev; required for live AI inference)

## 2. Environment Setup
1. Copy `.env.example` to `.env` at the repository root (`CivicFix_AI/.env`).
2. Set `DATABASE_URL`, `JWT_SECRET_KEY`, `CORS_ORIGINS`, and (when ready) `AI_ENABLED=true` + `GEMINI_API_KEY`. Never commit `.env`.

## 3. Backend Setup (`apps/api`)
```powershell
cd d:\Projects\CivicFix_AI_Starter_Project\CivicFix_AI\apps\api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```
Run migrations & seed reference data (against a live PostgreSQL+PostGIS database):
```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -c "from app.db.session import get_session_factory; from app.db.seed import seed_reference_data; db = get_session_factory()(); seed_reference_data(db)"
```
Optional development-only demo data:
```powershell
.\.venv\Scripts\python.exe -c "from app.db.session import get_session_factory; from app.db.seed_demo import seed_demo_data; db = get_session_factory()(); seed_demo_data(db)"
```
Start backend & run tests:
```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
.\.venv\Scripts\python.exe -m pytest -v
```

## 4. Frontend Setup (`apps/web`)
```powershell
cd d:\Projects\CivicFix_AI_Starter_Project\CivicFix_AI\apps\web
npm install
npm run dev
```
Build for production:
```powershell
npm run typecheck
npm run build
```

## 5. Deployment
See `docs/DEPLOYMENT_GUIDE.md` and `docs/PRODUCTION_ENVIRONMENT_CONFIGURATION.md` for Vercel (`apps/web/vercel.json`) and Render (`render.yaml`) setup.
