# Phase 6 Integration Audit

**Audit Date:** 2026-12-25  
**Scope:** Full-stack inspection of `apps/web/`, `apps/api/`, `alembic/`, `infra/`, and `docs/`.

---

## Findings & Classification

| Severity | Finding | Resolution / Status |
|---|---|---|
| **Blocked by Infra** | `node` and `npm` not installed on Windows host. | Cannot run `npm install`, `tsc -b`, `vite build`, or live browser tests; documented as prerequisite. |
| **Blocked by Infra** | Docker / PostgreSQL + PostGIS not installed on host; `psycopg_binary` blocked by Windows Application Control. | Verified offline Alembic SQL (`0001` & `0002`); live `ST_DWithin` & migration execution pending PostgreSQL+PostGIS host. |
| **Blocked by Infra** | No `.env` / `GEMINI_API_KEY` or Supabase credentials on host. | Live Gemini evaluation and live Supabase Storage upload remain unverified; mocked/local tests pass. |
| **Medium (Fixed)** | `ComplaintDetailsPage.tsx` still displayed static Phase 4 AI placeholder instead of calling `GET /api/v1/complaints/{id}/ai`. | Updated `ComplaintDetailsPage.tsx`, `complaintsService.ts`, and `api.ts` to fetch `CitizenAISummaryOut`. |
| **Medium (Fixed)** | `duplicate_detection.py` formatted `point_wkt` inside `text(...)` instead of a bound SQLAlchemy parameter. | Replaced with `func.ST_GeogFromText(point_wkt)` in `duplicate_detection.py`. |
| **Medium (Fixed)** | Missing `vercel.json` SPA rewrite rules and `render.yaml` backend deployment manifest. | Created `apps/web/vercel.json` and `render.yaml`. |
| **Low (Open Gap)** | `/api/v1/notifications` REST endpoint not implemented (only `notifications` DB table exists). | `/citizen/notifications` honestly displays pending backend state. |
| **Verified Working** | Auth, 4-role RBAC, Complaint CRUD, Image upload/retrieval, Lifecycle, Assignments, Evidence, Maps, Analytics, AI pipeline (mocked), and Demo seed. | Verified via `22/22` passing `pytest` cases against SQLite. |
