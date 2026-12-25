# Phase 14 — Supabase Storage Validation Guide

**Current Status:** Implemented & Mock-tested (`STORAGE_PROVIDER=local` locally verified; `SupabaseStorageBackend` mocked REST verified; live Supabase bucket Not verified).

## Safe Integration Checklist
1. Create a **private** bucket (`civicfix-private`) in Supabase Storage (do not make it public).
2. Set `STORAGE_PROVIDER=supabase`, `SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET=civicfix-private`, and `SUPABASE_SERVICE_ROLE_KEY` in backend env only (never in `apps/web`).
3. Upload a valid PNG/JPEG (<= `MAX_UPLOAD_MB=5`) via `POST /api/v1/complaints/{id}/images` and verify rejection of oversized or invalid-magic-byte files.
4. Verify authorized owner/staff retrieval (`GET /api/v1/complaints/{id}/images/{image_id}`) returns `200`, while unauthorized citizens receive `403` and unauthenticated callers receive `401`.
5. Delete test objects after verification.
