# Phase 14 — Reproducible Build & Installation Report

**Date:** 2026-12-25

## 1. Backend Reproducibility (`apps/api`)
- **Python:** `3.13.15` (`apps/api/.venv`)
- **Manifest:** `apps/api/requirements.txt` (15 pinned/bounded packages)
- **Integrity Check (`python -m pip check`):** `No broken requirements found.`
- **Tests (`python -m pytest -v`):** `25 passed, 0 failed, 0 skipped` in `7.16s`.
- **Migrations (`alembic upgrade head --sql` & `alembic downgrade 0003_notifications_metadata:base --sql`):** Both exited `0`.

## 2. Frontend Clean Isolated Installation (`apps/web`)
- **Node.js / npm:** `v22.12.0` / `10.9.0`
- **Lockfile:** `apps/web/package-lock.json`
- **Clean Isolated Test (`clean_web_test`):**
  - `npm ci --silent` → Exit `0`
  - `npm run typecheck` (`tsc --noEmit`) → Exit `0`
  - `npm run build` (`tsc -b && vite build`) → Exit `0` (`1718 modules transformed`, `11.41s`)
