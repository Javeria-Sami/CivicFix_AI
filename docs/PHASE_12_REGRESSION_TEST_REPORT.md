# Phase 12 Regression Test Report

**Date:** 2026-12-25

- **Backend (`apps/api/.venv/Scripts/python.exe -m pytest -v`):** **23 passed, 0 failed, 0 skipped** (`6.39s`) against in-memory SQLite + temporary local storage + mocked Gemini (includes new `test_notifications_auth_isolation_pagination_and_lifecycle`).
- **Alembic Offline SQL (`alembic upgrade head --sql`):** Exit code `0` (`0001_initial_schema` -> `0002_ai_analysis_metadata` -> `0003_notifications_metadata`).
- **Frontend TypeScript (`npm.cmd run typecheck`):** **PASSED** (0 errors).
- **Frontend Production Build (`npm.cmd run build`):** **PASSED** (`vite v6.4.6`, `1718 modules transformed`, `dist/assets/index-BhtgGYqw.js 622.01 kB`, built in `7.85s`).
