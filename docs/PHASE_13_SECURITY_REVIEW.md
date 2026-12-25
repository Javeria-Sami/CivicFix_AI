# Phase 13 — Security Review

**Scope:** Codebase configuration, auth, RBAC, storage, AI key isolation, error handling, and `npm audit` (not a professional penetration test).

## Findings & Severity
| ID | Severity | Finding | Status |
|---|---|---|---|
| SEC-13-01 | **Medium** | Swagger `/docs`, `/redoc`, `/openapi.json` were enabled even when `APP_ENV=production`. | **Fixed** (`main.py` disables docs in production) |
| SEC-13-02 | **Medium** | `APP_ENV=production` with `STORAGE_PROVIDER=supabase` did not fail fast if `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` was empty. | **Fixed** (`settings.py` + `test_production_settings_guardrails`) |
| SEC-13-03 | **Low** | `npm audit --json` reported `3` dev/build dependency advisories (`0` critical, `2` high, `1` moderate, `0` low). | **Documented** (no blind upgrade performed to protect validated build) |
| SEC-13-04 | **Informational** | Argon2id password hashing, JWT `HS256` with `exp`/`sub`/`role`/`type`, object-level RBAC, Pillow image validation, and server-only `GEMINI_API_KEY` verified intact. | **Verified** |
