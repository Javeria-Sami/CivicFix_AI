# CivicFix AI — Backend Implementation

**Version:** 1.0 (Phase 3)  
**Date:** 2026-12-25  
**Framework:** FastAPI (`apps/api`)

---

## 1. Implemented Architecture

The backend follows a layered architecture:
- `app/main.py`: FastAPI initialization, CORS middleware, centralized exception handlers, `/health` (with DB connectivity check), and `/api/v1` router mount.
- `app/settings.py`: `pydantic-settings` configuration with comma-separated `CORS_ORIGINS` parsing and production secret validation.
- `app/core/`: Argon2id + JWT security (`security.py`), 4-role RBAC (`permissions.py`), standardized JSON error handlers (`exceptions.py`), and structured logging (`logging.py`).
- `app/dependencies.py`: `get_current_user` and `require_roles(...)` FastAPI dependencies.
- `app/db/`: SQLAlchemy 2.x `Base`, `GUID`, `GeographyPoint`, lazy `get_engine()`/`get_db()`, 11 ORM models, and idempotent `seed_reference_data()`.
- `app/schemas/`: Pydantic v2 request/response DTOs.
- `app/storage/`: `StorageBackend` abstraction with `LocalStorageBackend` and `SupabaseStorageBackend`, plus Pillow magic-byte validation.
- `app/services/`: `auth_service`, `category_service`, and `complaint_service` (CRUD, lifecycle state machine, assignments, resolution evidence, maps, analytics).
- `app/api/v1/endpoints/`: Thin HTTP routers (`auth`, `users`, `categories`, `complaints`, `maps`, `analytics`).

## 2. Running Locally
```powershell
cd apps/api
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```
OpenAPI docs are available at `http://localhost:8000/docs`.
