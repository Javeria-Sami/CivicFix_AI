# Phase 13 — Render Backend Deployment Readiness

**Status:** **Implemented & Locally verified; Public deployment Not performed (by rule)**

## 1. Verified Configuration (`render.yaml`)
- **Service:** `civicfix-ai-api` (`runtime: python`, `PYTHON_VERSION: "3.13"`, `rootDir: apps/api`)
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check:** `/health` (returns `200` when DB is reachable or `503` without exposing credentials)

## 2. Production Hardening Applied in Phase 13
- `apps/api/app/main.py`: Disables Swagger `/docs`, `/redoc`, and `/openapi.json` when `APP_ENV=production`.
- `apps/api/app/settings.py`: Enforces non-default `JWT_SECRET_KEY` (>= 32 chars), non-default `DATABASE_URL`, and required `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` when `APP_ENV=production` and `STORAGE_PROVIDER=supabase`.
- **Operator Note:** `CORS_ORIGINS` (`sync: false`) must be explicitly set on Render to the deployed Vercel origin (e.g. `https://civicfix-ai.vercel.app`) before going live.
