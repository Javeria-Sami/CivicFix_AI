# CivicFix AI — Deployment Guide

**Date:** 2026-12-25  
**Deployment Status on Current Host:** **Not Deployed** (no cloud credentials/access configured; deployment manifests and step-by-step instructions prepared).

---

## 1. Managed PostgreSQL + PostGIS
1. Provision a PostgreSQL 16 database with PostGIS 3.4+ (e.g., Supabase Postgres, Neon with PostGIS, or Render Postgres).
2. Confirm `CREATE EXTENSION IF NOT EXISTS postgis;` is permitted for the database user.

## 2. Private Object Storage (Supabase Storage)
1. Create a **private** bucket named `civicfix-private`.
2. Copy the Project URL and `service_role` key into backend environment variables only.

## 3. Backend Deployment (Render — `render.yaml`)
1. Connect the repository to Render using the root [render.yaml](file:///d:/Projects/CivicFix_AI_Starter_Project/CivicFix_AI/render.yaml).
2. Build command: `pip install -r requirements.txt` (in `apps/api`).
3. Start command: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
4. Set `DATABASE_URL`, `JWT_SECRET_KEY`, `CORS_ORIGINS`, `GEMINI_API_KEY`, `AI_ENABLED=true`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`.
5. Run reference seeding once (`python -c "from app.db.session import get_session_factory; from app.db.seed import seed_reference_data; db = get_session_factory()(); seed_reference_data(db)"`) and provision the initial `authority_admin`.
6. Verify `GET https://<backend-url>/health` returns `{"status":"ok","database":"connected"}`.

## 4. Frontend Deployment (Vercel — `apps/web/vercel.json`)
1. Import `apps/web` as the Root Directory in Vercel (Framework: Vite, Build: `npm run build`, Output: `dist`).
2. Set `VITE_API_BASE_URL=https://<backend-url>/api/v1`.
3. Deploy and verify SPA routing (`/login`, `/citizen/dashboard`, `/authority/dashboard`) and CORS connectivity.
