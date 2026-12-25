# Phase 13 — Vercel Frontend Deployment Readiness

**Status:** **Locally verified (build passes); Public deployment Not performed (by rule)**

## 1. Verified Configuration
- **Root Directory:** `apps/web`
- **Build Command:** `npm run build` (`tsc -b && vite build`)
- **Output Directory:** `dist`
- **SPA Routing:** `apps/web/vercel.json` rewrites `/(.*)` to `/index.html`.
- **Environment Variables (Public Only):** `VITE_API_BASE_URL` (e.g., `https://<render-service>.onrender.com/api/v1`). Verified via source scan that no other `VITE_*` variables or server secrets exist in `apps/web/src/`.
- **Build Verification:** `npm.cmd run typecheck` (`0` errors) and `npm.cmd run build` (`1718 modules transformed`, `dist/assets/index-BhtgGYqw.js 622.01 kB`) passed.

## 2. Post-Deployment Smoke Test Checklist
1. Load `/` and confirm no console errors and `VITE_API_BASE_URL` points to the Render HTTPS API.
2. Refresh `/citizen/dashboard` and `/authority/dashboard` to verify SPA rewrite (`200 OK`).
3. Log in and verify CORS preflight succeeds against the Render `CORS_ORIGINS` allowlist.
