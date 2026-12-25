# Phase 10 Environment Verification

**Date:** 2026-12-25

| Tool / Service | Detected Version / Status | Availability | Verification Result | Blockers |
|---|---|---|---|---|
| **Portable Node.js LTS** | `v22.12.0` | User-space scratch | **Available** | System-wide PATH absent; PowerShell `npm.ps1` blocked by ExecutionPolicy (`npm.cmd` works). |
| **npm** | `10.9.0` | User-space scratch | **Available** | Use `npm.cmd`. |
| **Python** | `3.13.15` | System + `apps/api/.venv` | **Available** | None. |
| **Google Chrome** | Installed (`Program Files`) | Host | **Available** | Accessible via `browser` subagent / DevTools. |
| **PostgreSQL / `psql`** | `NOT FOUND` | Unavailable | **Blocked** | Using SQLite for local runtime verification; live PostGIS unverified. |
| **Docker** | `NOT FOUND` | Unavailable | **Blocked** | Cannot launch `infra/docker-compose.yml`. |
| **Git** | `NOT FOUND` (PATH) | Bundled in GitHub Desktop | **Available via GitHub Desktop** | Not in PATH. |
| **`.env` / `GEMINI_API_KEY`** | `False` / `False` | Unconfigured | **Blocked** | AI runs in `unavailable` fallback mode during local runtime demo. |
