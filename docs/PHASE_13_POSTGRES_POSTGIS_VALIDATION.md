# Phase 13 — PostgreSQL 16 & PostGIS 3.4 Validation

**Status:** **Offline migration SQL verified; Live PostgreSQL/PostGIS Blocked (host missing `psql`/`docker`)**

## 1. Environment Discovery
- `psql`, `pg_ctl`, `postgres`, `initdb`, `docker`, and `docker-compose` are not installed on this Windows host, and no PostgreSQL Windows service exists.
- Containerized PostgreSQL/PostGIS definition exists in `infra/docker-compose.yml` (`postgis/postgis:16-3.4`).

## 2. Migration Chain & Schema Audit (`0001` → `0002` → `0003`)
- **Defect Found & Fixed:** In `apps/api/alembic/versions/0001_initial_schema.py`, `Geography(geometry_type="POINT", srid=4326)` defaulted to `spatial_index=True`, which emitted `idx_complaints_location_geog` alongside the explicit `ix_complaints_location_geog` GiST index. Updated to `spatial_index=False` so only the single `ix_complaints_location_geog` GiST index is emitted.
- **Offline Upgrade (`alembic upgrade head --sql`):** Exit code `0`. Emits `CREATE EXTENSION IF NOT EXISTS postgis;`, `location_geog geography(POINT,4326) NOT NULL`, `CREATE INDEX ix_complaints_location_geog ON complaints USING gist (location_geog);`, `ai_analyses` metadata columns (`0002`), and `notifications` metadata columns (`0003`).
- **Offline Downgrade (`alembic downgrade 0003_notifications_metadata:base --sql`):** Exit code `0`. Cleanly drops `0003`, `0002`, and `0001` schema objects in reverse dependency order.

## 3. Spatial Query Implementation
- `apps/api/app/ai/duplicate_detection.py` uses `func.ST_GeogFromText(...)`, `func.ST_Distance(...)`, and `func.ST_DWithin(...)` when `dialect == "postgresql"`, and falls back to `haversine_meters` only for SQLite tests.
- **Not Verified:** Live `ST_DWithin`, GiST index plan execution, and constraint enforcement against a running PostgreSQL 16 + PostGIS 3.4 server remain **Not verified** pending PostgreSQL provisioning.
