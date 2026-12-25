# CivicFix AI — Repository Audit Report (Phase 0)

**Audit Date:** 2026-12-25  
**Repository Path:** `d:\Projects\CivicFix_AI_Starter_Project\CivicFix_AI`  
**Audit Scope:** Complete repository inspection, dependency & tooling check, security & configuration review, and build/test baseline verification.

---

## 1. Executive Summary

The repository is a **clean, minimal starter scaffold** for CivicFix AI. It provides a well-structured monorepo layout (`apps/web`, `apps/api`, `docs`, `infra`, `tests`), accurate HCI colour tokens in CSS, a minimal FastAPI health endpoint, and concise starter documentation. However, **no core application features, database models, migrations, authentication, AI services, or tests (beyond a single health check) are implemented yet**, and **local development dependencies are not yet installed**.

Additionally, **Node.js/npm, Docker, and Git are not installed or available in the current Windows environment PATH**, while **Python 3.13.15** is installed. These tooling gaps must be addressed (or worked around cleanly, e.g., installing Node.js/Docker or using SQLite/cloud PostgreSQL for local dev) before frontend builds and containerized PostGIS can run locally.

---

## 2. Existing Repository Structure

| Path | Status | Purpose / Contents |
|---|---|---|
| `README.md` | Present (43 lines) | Project overview, proposed stack, quick start, HCI tokens, security basics. |
| `PROJECT_STATUS.md` | Present (7 lines) | Confirms initial scaffold state; lists unimplemented features. |
| `.env.example` | Present (9 lines) | Backend & frontend example env vars (`DATABASE_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `APP_ENV`, `CORS_ORIGINS`, `VITE_API_BASE_URL`). |
| `.gitignore` | Present (12 lines) | Ignores `node_modules/`, `dist/`, `.venv/`, `__pycache__/`, `.env`, `.env.*`, etc. |
| `infra/docker-compose.yml` | Present (19 lines) | `postgis/postgis:16-3.4` container (`civicfix-db`) on port `5432`. |
| `infra/README.md` | Present (3 lines) | Warns that default DB credentials are for local dev only. |
| `apps/api/` | Minimal scaffold | FastAPI app (`app/main.py`, `app/settings.py`), `requirements.txt`, `pyproject.toml`, `tests/test_health.py`, and empty placeholder packages (`models`, `schemas`, `services`, `api/routes`, `core`, `db`, `alembic/versions`). |
| `apps/web/` | Minimal scaffold | Vite + React + TypeScript landing page (`src/App.tsx`, `src/styles.css`, `src/main.tsx`, `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`) and empty feature folders (`components`, `features/complaints`, `features/dashboard`, `lib`, `pages`). |
| `docs/` | Starter outlines (9 files) | Concise starter docs (13–43 lines each): `PROJECT_PLAN.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `HCI_UI_UX_GUIDELINES.md`, `AI_PROMPT_DESIGN.md`, `TEST_PLAN.md`, `DEPLOYMENT.md`, `FINAL_SUBMISSION_CHECKLIST.md`. |
| `tests/fixtures/` | Empty | Only `.gitkeep` present. |

---

## 3. Working vs. Incomplete vs. Missing Components

### 3.1 Working (By Inspection)
- **FastAPI skeleton** (`apps/api/app/main.py`): Defines `/health` and `/api/v1` and configures `CORSMiddleware`.
- **Landing page UI** (`apps/web/src/App.tsx`, `apps/web/src/styles.css`): Implements the official CivicFix AI colour palette (`#FFFFFF`, `#F4F7FA`, `#142B45`, `#16845B`, `#E9F4EF`, `#344054`, `#F0B429`, `#D94B4B`) and `Inter` font with responsive CSS.
- **Docker Compose PostGIS definition** (`infra/docker-compose.yml`): Valid `postgis/postgis:16-3.4` service definition with healthcheck.

### 3.2 Incomplete / Broken Configuration
1. **Alembic incomplete**: `apps/api/alembic/versions/.gitkeep` exists, but `alembic.ini` and `alembic/env.py` are missing.
2. **Backend `CORS_ORIGINS` parsing risk** (`apps/api/app/settings.py`): `cors_origins: list[str] = ["http://localhost:5173"]` in `pydantic-settings` v2 fails to parse a plain string `CORS_ORIGINS=http://localhost:5173` from `.env` (expects JSON array syntax `["http://localhost:5173"]` unless a custom validator/parser is added).
3. **Frontend `package.json` unpinned versions**: All dependencies (`react`, `vite`, `typescript`, `lucide-react`, `@vitejs/plugin-react`) use `"latest"` instead of pinned/semver ranges, risking breaking changes. Missing `@types/react` and `@types/react-dom` for `tsc -b`.
4. **Frontend buttons non-functional**: `Sign in`, `Report a problem`, `Track a complaint`, and nav links in `apps/web/src/App.tsx` have no routing or handlers.
5. **CSS maintainability**: `apps/web/src/styles.css` is minified onto 2 lines, making maintenance difficult; Tailwind CSS and shadcn/ui are not yet configured.

### 3.3 Missing Functionality & Dependencies
- **Backend missing packages**: `google-genai`, password hashing (`pwdlib`/`passlib`/`bcrypt`/`argon2-cffi`), JWT (`PyJWT`), `geoalchemy2`, `Pillow`, `email-validator`.
- **Frontend missing packages**: `react-router-dom`, `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`, `tailwindcss`, `leaflet`/`react-leaflet`, charting library (e.g., `recharts`), `@types/react`, `@types/react-dom`.
- **Missing application modules**: Auth & RBAC (4 roles: Citizen, Authority Admin, Complaint Officer, Field Staff), DB models & PostGIS integration, Complaint CRUD, Image upload & validation, Status lifecycle & history, Gemini AI classification/summarization/image analysis, Hybrid duplicate detection, Priority recommendation engine, Interactive map, Authority analytics, Frontend portals (Citizen & Authority), Deployment configs.

---

## 4. Environment & Verification Baseline

| Check | Result | Notes |
|---|---|---|
| Python | **Available** (`3.13.15`) | `pip 26.2.1` present; no `.venv` created yet. |
| Backend `pytest` | **Not run (Failed to launch)** | `No module named pytest` — `apps/api/requirements.txt` not installed yet. |
| Node.js / npm | **Not installed** | `node` and `npm` not found in PATH or standard install locations. |
| Frontend `tsc` / `vite build` | **Not run** | `node` / `npm` unavailable and `node_modules` not installed. |
| Docker | **Not installed** | `docker` not found in PATH or standard install locations. |
| Git | **Not installed / No repo** | `git` not found; no `.git` directory exists in workspace. |

---

## 5. Security & Configuration Risks Identified

1. **Missing JWT & Session Secrets**: `.env.example` lacks `JWT_SECRET_KEY`, `ACCESS_TOKEN_EXPIRE_MINUTES`, and storage configuration (`STORAGE_BACKEND`, `UPLOAD_DIR`, `MAX_UPLOAD_MB`).
2. **Default Dev DB Credentials**: `infra/docker-compose.yml` and `.env.example` use `civicfix:civicfix_dev`; must be overridden in any non-local environment.
3. **Upload Security Not Implemented**: `python-multipart` is listed, but no MIME/magic-byte validation, file size limits, or private storage path exists yet.
4. **Role & Category Alignment Gap**: Starter `docs/PROJECT_PLAN.md` lists 3 roles and includes `other` category, whereas the project specification requires 4 roles (`Citizen`, `Authority Administrator`, `Complaint Officer`, `Field Staff`) and 5 initial extensible categories.

---

## 6. Recommended Corrections & Phase Readiness

1. **Install / Provision Local Tooling**: Install Node.js LTS (for frontend build/verification) and either Docker Desktop or a local PostgreSQL+PostGIS instance (with SQLite/SpatiaLite or mockable geospatial fallback for unit tests). Optionally initialize Git if version control is desired.
2. **Create Python Virtual Environment**: Set up `apps/api/.venv` and install pinned backend dependencies.
3. **Align Requirements in Phase 1**: Reconcile the 4-role RBAC model and extensible 5-category taxonomy in `docs/SRS.md` and `docs/USER_ROLES_AND_PERMISSIONS.md`.
4. **Fix `CORS_ORIGINS` & `package.json` Early**: Add comma-separated string parsing for `CORS_ORIGINS` in `settings.py` and pin frontend dependencies in `package.json` when Phase 3/4 begin.

**Phase 0 Readiness:** Repository baseline is fully understood. Ready to proceed to **Phase 1: Requirements and System Design** upon phase gate approval.
