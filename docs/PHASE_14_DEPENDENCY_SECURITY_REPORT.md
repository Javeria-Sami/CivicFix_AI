# Phase 14 — Frontend Dependency Security Report

**Date:** 2026-12-25  
**Lockfile:** `apps/web/package-lock.json` (present and preserved)

## 1. `npm audit` Summary (Before & After)
- **Before:** `3` advisories (`0` critical, `2` high, `1` moderate)
- **Non-Force Dry Run (`npm audit fix --dry-run`):** `0` non-breaking patches available.
- **After:** `3` advisories (`0` critical, `2` high, `1` moderate) — intentionally preserved without `--force` breaking major-version upgrades.

## 2. Advisory Breakdown & Exploitability Assessment
| Package | Installed / Path | Severity | Advisories | Upgrade Required | Exploitability in CivicFix AI |
|---|---|---|---|---|---|
| `react-router` | `6.0.0–7.18.2` (via `react-router-dom@^6.28.0`) | High / Moderate | `GHSA-wrjc-x8rr-h8h6`, `GHSA-337j-9hxr-rhxg`, `GHSA-7m2v-44vx-v55w`, `GHSA-x8j4-g9rr-8j87` | `react-router-dom@7.18.8` (**Breaking v6 → v7**) | **Low:** CivicFix AI is a client-side Vite SPA (no SSR hydration), and routes/links use static internal paths rather than untrusted query redirects. |
| `zod` | `^3.23.8` (direct, paired with `@hookform/resolvers@^3.9.1`) | High | `GHSA-mrhx-c7xc-m3w5` (memory exhaustion on oversized constrained collections) | `zod@4.6.7` (**Breaking v3 → v4**) | **Low:** Used solely for client-side browser form validation; `@hookform/resolvers@3.9.1` targets Zod v3. |

## 3. Decision
Per Phase 14 policy, major breaking upgrades (`react-router-dom` v7, `zod` v4) were **not** forced blindly. Both remain documented as low-risk in this SPA architecture and scheduled for a future planned major dependency upgrade.
