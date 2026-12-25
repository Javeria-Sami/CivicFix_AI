# CivicFix AI — Database Implementation

**Version:** 1.0 (Phase 3)  
**Date:** 2026-12-25  
**ORM / Migrations:** SQLAlchemy 2.x + Alembic + GeoAlchemy2

---

## 1. Implemented Entities (11 Models)
1. `roles` (`Role`)
2. `users` (`User`)
3. `complaint_categories` (`ComplaintCategory`)
4. `complaints` (`Complaint` — includes `Geography(Point, 4326)` + GIST index in PostgreSQL)
5. `complaint_images` (`ComplaintImage`)
6. `ai_analyses` (`AIAnalysis`)
7. `duplicate_matches` (`DuplicateMatch`)
8. `complaint_assignments` (`ComplaintAssignment`)
9. `complaint_status_history` (`ComplaintStatusHistory`)
10. `resolution_evidence` (`ResolutionEvidence`)
11. `notifications` (`Notification`)

## 2. Alembic Migrations & PostGIS Prerequisites
- Configuration: `apps/api/alembic.ini` and `apps/api/alembic/env.py`.
- Initial Migration: `apps/api/alembic/versions/0001_initial_schema.py`.
- On PostgreSQL, the migration runs `CREATE EXTENSION IF NOT EXISTS postgis` and creates `ix_complaints_location_geog` using `GIST`.
- **Coordinate Order:** API accepts explicit `latitude` and `longitude` fields and stores PostGIS WKT `SRID=4326;POINT(longitude latitude)`.
- **Offline SQL Check:** Verified via `alembic upgrade head --sql`. Live PostgreSQL+PostGIS execution remains pending until a PostgreSQL+PostGIS instance is provisioned.

## 3. Reference Seeding & Initial Admin Provisioning
`app/db/seed.py` (`seed_reference_data(db)`) idempotently seeds the 4 roles and 5 initial complaint categories. No hardcoded production admin accounts are seeded; an initial `authority_admin` should be provisioned via a secure one-time CLI/environment script during deployment.
