# CivicFix AI — Authentication and Security

**Version:** 1.0 (Phase 3)  
**Date:** 2026-12-25

---

## 1. Password & Token Security
- **Password Hashing:** Argon2id via `argon2-cffi` (`PasswordHasher`). Plaintext passwords are never stored or returned.
- **JWT Access Tokens:** Signed with `HS256` using `JWT_SECRET_KEY`, including `sub`, `role`, `iat`, `exp`, and `type="access"`.
- **Production Guard:** `Settings._validate_production_secrets` rejects startup in `APP_ENV=production` if `JWT_SECRET_KEY` is missing, <32 chars, or uses the dev placeholder, or if `DATABASE_URL` uses `civicfix_dev`.

## 2. Server-Side RBAC & Ownership
- Public `/api/v1/auth/register` always assigns `citizen` and ignores client role fields.
- Only `authority_admin` can create/update staff accounts (`/users/staff`, `/users/{id}`) or categories.
- `citizen` users can only view/edit/upload images for their own complaints (`reporter_id == current_user.id`), and edits lock once status leaves `submitted`.
- `field_staff` users can only view/update progress/upload evidence for actively assigned complaints and cannot transition to `resolved` or `rejected`.

## 3. Upload & Error Security
- Uploaded images are inspected via Pillow (`img.verify()`) to validate actual JPEG/PNG/WebP content and size (`<= 5 MB`), rejecting disguised executables with HTTP `415`.
- Centralized exception handlers return sanitized JSON `{error: {code, message, details}}` without stack traces or credentials.
