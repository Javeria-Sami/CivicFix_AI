# Phase 14 — Vercel & Render Deployment Handover

**Deployment Status:** Configuration verified locally; public deployment **Not performed** (requires user credentials & authorization).

## 1. Vercel (Frontend)
- **Root Directory:** `apps/web`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Rewrite:** `apps/web/vercel.json` (`/(.*) -> /index.html`)

## 2. Render (Backend, `render.yaml`)
- **Root Directory:** `apps/api` | **Runtime:** Python `3.13`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check:** `/health`

## 3. Environment Variables Reference
| Variable | Service | Required | Example Format | Classification | Purpose |
|---|---|---|---|---|---|
| `VITE_API_BASE_URL` | Vercel | Required | `https://<api>.onrender.com/api/v1` | **Public** | Backend API base URL |
| `APP_ENV` | Render | Required | `production` | Public | Enables strict secret checks & disables `/docs` |
| `DATABASE_URL` | Render | Required | `postgresql+psycopg://user:pass@host:5432/db` | **Secret** | PostgreSQL + PostGIS connection string |
| `JWT_SECRET_KEY` | Render | Required | `<32+ char random string>` | **Secret** | JWT `HS256` signing key |
| `CORS_ORIGINS` | Render | Required | `https://<app>.vercel.app` | Public | Allowed frontend origin(s) |
| `STORAGE_PROVIDER` | Render | Required | `supabase` | Public | Storage backend (`local` or `supabase`) |
| `SUPABASE_URL` | Render | Cond. | `https://<project>.supabase.co` | Public/Config | Supabase project URL |
| `SUPABASE_STORAGE_BUCKET` | Render | Cond. | `civicfix-private` | Public/Config | Private storage bucket name |
| `SUPABASE_SERVICE_ROLE_KEY` | Render | Cond. | `<supabase-service-role-key>` | **Secret** | Server-side storage auth |
| `AI_ENABLED` | Render | Optional | `false` or `true` | Public | Feature flag for Gemini |
| `GEMINI_API_KEY` | Render | Cond. | `<gemini-api-key>` | **Secret** | Server-side Gemini API key |
