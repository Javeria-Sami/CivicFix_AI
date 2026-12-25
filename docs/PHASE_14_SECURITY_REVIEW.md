# Phase 14 — Security Review

**Scope:** Full-stack code & dependency security review (not a professional penetration test).

| Severity | Finding | Status |
|---|---|---|
| **Critical** | None identified | — |
| **High** | `zod` (`GHSA-mrhx-c7xc-m3w5`) & `react-router` (`GHSA-wrjc-x8rr-h8h6`, `GHSA-337j-9hxr-rhxg`, `GHSA-7m2v-44vx-v55w`) advisories in `apps/web` | **Mitigated / Documented** (require breaking major upgrades v4/v7; low exploitability in client-only SPA) |
| **Medium** | `react-router` ReDoS (`GHSA-x8j4-g9rr-8j87`) | **Mitigated / Documented** (static routes only) |
| **Informational** | Argon2id, JWT `HS256`, RBAC, notification/complaint ownership, Pillow magic-byte validation, prompt-injection `SYSTEM_GUARDRAIL`, production `/docs` disablement, and server-only `GEMINI_API_KEY` | **Verified** |
