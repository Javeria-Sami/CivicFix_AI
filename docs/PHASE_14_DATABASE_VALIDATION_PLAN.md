# Phase 14 — Database Validation Plan (PostgreSQL 16 + PostGIS 3.4)

**Offline Verification Completed:** `0001_initial_schema` → `0002_ai_analysis_metadata` → `0003_notifications_metadata` (`upgrade head --sql` and `downgrade ...:base --sql` both exit `0`; single `ix_complaints_location_geog` GiST index verified).

## Live Execution Procedure (Run When PostgreSQL/PostGIS Is Available)
1. **Connectivity:** `SELECT version();` and `SELECT PostGIS_Full_Version();`.
2. **Migration Roundtrip (Disposable DB):** `alembic upgrade head`, `alembic downgrade base`, `alembic upgrade head`.
3. **CRUD & Constraints:** Insert/query complaints, AI analyses, duplicate matches, status history, resolution evidence, and notifications; verify foreign keys and unique constraints.
4. **Spatial Queries:** Insert `Geography(Point, 4326)` points in Peshawar (`34.0151, 71.5249`), execute `ST_DWithin` (250m) and `ST_Distance`, and confirm `EXPLAIN ANALYZE` uses `ix_complaints_location_geog` GiST index.
5. **Test Suite:** Run `DATABASE_URL=postgresql+psycopg://... pytest -v` alongside existing SQLite tests.
