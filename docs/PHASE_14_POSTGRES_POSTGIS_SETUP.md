# Phase 14 — Local PostgreSQL 16 + PostGIS 3.4 Setup Guide

**Current Host Status:** **Blocked** (`psql`, `pg_ctl`, `postgres`, `initdb`, and `docker` are not installed on this Windows host).

## Reproducible Local Setup (via `infra/docker-compose.yml`)
1. Install Docker Desktop (or PostgreSQL 16 + PostGIS 3.4 locally).
2. From the repository root, start the isolated database container:
   ```powershell
   docker compose -f infra/docker-compose.yml up -d db
   ```
3. Copy `.env.example` to `.env` (using `DATABASE_URL=postgresql+psycopg://civicfix:civicfix_dev@localhost:5432/civicfix`).
4. Run Alembic migrations from `apps/api`:
   ```powershell
   .\.venv\Scripts\alembic.exe upgrade head
   ```
5. Cleanup when finished:
   ```powershell
   docker compose -f infra/docker-compose.yml down -v
   ```
