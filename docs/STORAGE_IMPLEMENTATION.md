# CivicFix AI — Storage Implementation

**Version:** 1.0 (Phase 3)  
**Date:** 2026-12-25

---

## 1. Storage Abstraction
`app/storage/base.py` defines `StorageBackend` (`save_bytes`, `read_bytes`, `delete`), selected via `STORAGE_PROVIDER` in `app/storage/factory.py`:
- **`local` (`LocalStorageBackend`):** Stores files under `STORAGE_LOCAL_DIR` with path-traversal protection. Used in local development and automated tests.
- **`supabase` (`SupabaseStorageBackend`):** Calls Supabase Storage authenticated REST endpoints using `SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET`, and `SUPABASE_SERVICE_ROLE_KEY`. *(Not tested against a live Supabase project in Phase 3; requires production credentials.)*

## 2. Image Validation
`validate_and_inspect_image()` enforces:
- Non-empty payload and `<= MAX_UPLOAD_MB` (default `5 MB`).
- Actual image verification via `Pillow` (`JPEG`, `PNG`, `WEBP` only); rejects disguised text/executables with HTTP `415`.
- SHA-256 content digest and non-enumerable UUID storage keys (`complaints/{id}/{uuid}.{ext}`).
- Private retrieval via `GET /api/v1/complaints/{id}/images/{image_id}` gated by RBAC/ownership checks.
