# CivicFix AI — Database Design

**Version:** 1.0  
**Date:** 2026-12-25  
**Database Engine:** PostgreSQL 16 + PostGIS 3.4

---

## 1. Design Conventions & Policies

- **Primary Keys:** UUID v4 (`uuid.uuid4()`) on all primary entities for non-enumerable IDs.
- **Timestamps:** `created_at` and `updated_at` (`TIMESTAMPTZ`, UTC) on mutable entities; `created_at` on append-only audit logs.
- **Geospatial Representation:** PostGIS `Geography(Point, 4326)` column (`location_geog`) paired with `latitude` and `longitude` (`DOUBLE PRECISION`) for accurate meter-based distance queries (`ST_DWithin`, `ST_Distance`) in Peshawar (`SRID 4326`).
- **Soft Deletion Policy:** `users` use `is_active` (boolean) instead of hard deletion to preserve audit trails. `complaints` use status transitions (`rejected`) and an optional `deleted_at` (`TIMESTAMPTZ`, nullable) for administrative archival without breaking foreign-key history.
- **Image Storage:** Binary image files are **never** stored in PostgreSQL. Object storage keys (`storage_key`) and metadata (`content_type`, `file_size_bytes`, `sha256_hash`) are stored in `complaint_images` and `resolution_evidence`.
- **AI Analysis Versioning:** `ai_analyses` allows multiple versioned rows per complaint (`version` integer + `is_latest` boolean) so re-runs preserve prior AI outputs for evaluation and auditability.
- **Duplicate Policy:** `duplicate_matches` links `complaint_id` and `candidate_complaint_id` as a candidate pair for human review (`pending_review`, `confirmed`, `dismissed`). AI never auto-merges complaints.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    ROLES ||--o{ USERS : assigns
    USERS ||--o{ COMPLAINTS : reports
    COMPLAINT_CATEGORIES ||--o{ COMPLAINTS : categorizes
    COMPLAINTS ||--o{ COMPLAINT_IMAGES : has
    COMPLAINTS ||--o{ AI_ANALYSES : analyzed_by
    COMPLAINTS ||--o{ DUPLICATE_MATCHES : source_of
    COMPLAINTS ||--o{ DUPLICATE_MATCHES : candidate_for
    COMPLAINTS ||--o{ COMPLAINT_ASSIGNMENTS : assigned_via
    USERS ||--o{ COMPLAINT_ASSIGNMENTS : assigned_to
    COMPLAINTS ||--o{ COMPLAINT_STATUS_HISTORY : tracks
    USERS ||--o{ COMPLAINT_STATUS_HISTORY : changed_by
    COMPLAINTS ||--o{ RESOLUTION_EVIDENCE : resolved_with
    USERS ||--o{ NOTIFICATIONS : receives
```

---

## 3. Entity Specifications

### 3.1 `roles`
- **Purpose:** Normalized RBAC role catalog (`citizen`, `field_staff`, `complaint_officer`, `authority_admin`).
- **Columns:** `id` (UUID PK), `slug` (VARCHAR(32) UNIQUE NOT NULL), `name` (VARCHAR(64) NOT NULL), `description` (TEXT), `created_at` (TIMESTAMPTZ).

### 3.2 `users`
- **Purpose:** Stores citizens and authority staff accounts.
- **Columns:** `id` (UUID PK), `role_id` (UUID FK -> `roles.id` NOT NULL), `full_name` (VARCHAR(120) NOT NULL), `email` (VARCHAR(255) UNIQUE NOT NULL), `password_hash` (VARCHAR(255) NOT NULL), `is_active` (BOOLEAN DEFAULT TRUE), `created_at`, `updated_at`.
- **Indexes:** `idx_users_email` (unique), `idx_users_role_id`.

### 3.3 `complaint_categories`
- **Purpose:** Extensible category catalog seeded with the 5 initial CivicFix AI categories.
- **Columns:** `id` (UUID PK), `slug` (VARCHAR(64) UNIQUE NOT NULL), `name` (VARCHAR(100) NOT NULL), `description` (TEXT), `default_priority_weight` (INTEGER DEFAULT 1), `is_active` (BOOLEAN DEFAULT TRUE), `created_at`, `updated_at`.
- **Seeded Slugs:** `road_damage`, `garbage_accumulation`, `water_leakage`, `drainage_sewerage`, `damaged_streetlights`.

### 3.4 `complaints`
- **Purpose:** Core complaint record submitted by a citizen.
- **Columns:**
  - `id` (UUID PK)
  - `tracking_code` (VARCHAR(24) UNIQUE NOT NULL, e.g., `CFX-2026-000001`)
  - `reporter_id` (UUID FK -> `users.id` NOT NULL)
  - `category_id` (UUID FK -> `complaint_categories.id` NOT NULL)
  - `title` (VARCHAR(160) NULLABLE)
  - `description` (TEXT NOT NULL)
  - `address_text` (VARCHAR(255) NULLABLE)
  - `latitude` (DOUBLE PRECISION NOT NULL)
  - `longitude` (DOUBLE PRECISION NOT NULL)
  - `location_geog` (`Geography(Point, 4326)` NOT NULL)
  - `status` (VARCHAR(32) NOT NULL DEFAULT `'submitted'`)
  - `priority` (VARCHAR(16) NOT NULL DEFAULT `'medium'`)
  - `priority_overridden` (BOOLEAN DEFAULT FALSE)
  - `ai_status` (VARCHAR(24) NOT NULL DEFAULT `'pending'`)
  - `deleted_at` (TIMESTAMPTZ NULLABLE)
  - `created_at`, `updated_at`
- **Indexes:** `idx_complaints_tracking_code` (unique), `idx_complaints_reporter_id`, `idx_complaints_status`, `idx_complaints_category_id`, `idx_complaints_priority`, `idx_complaints_created_at`, **GIST index** `idx_complaints_location_geog` on `location_geog`.

### 3.5 `complaint_images`
- **Purpose:** Metadata for citizen-uploaded photographs.
- **Columns:** `id` (UUID PK), `complaint_id` (UUID FK -> `complaints.id` ON DELETE CASCADE), `storage_key` (VARCHAR(512) NOT NULL), `original_filename` (VARCHAR(255)), `content_type` (VARCHAR(64) NOT NULL), `file_size_bytes` (INTEGER NOT NULL), `sha256_hash` (VARCHAR(64)), `created_at`.
- **Indexes:** `idx_complaint_images_complaint_id`.

### 3.6 `ai_analyses`
- **Purpose:** Stores versioned Gemini + deterministic priority outputs for each complaint.
- **Columns:**
  - `id` (UUID PK)
  - `complaint_id` (UUID FK -> `complaints.id` ON DELETE CASCADE)
  - `version` (INTEGER NOT NULL DEFAULT 1)
  - `is_latest` (BOOLEAN NOT NULL DEFAULT TRUE)
  - `model_name` (VARCHAR(64) NOT NULL)
  - `suggested_category_slug` (VARCHAR(64))
  - `subcategory` (VARCHAR(100))
  - `summary` (TEXT)
  - `image_evidence` (TEXT)
  - `confidence` (DOUBLE PRECISION)
  - `needs_human_review` (BOOLEAN DEFAULT TRUE)
  - `recommended_priority` (VARCHAR(16))
  - `priority_score` (DOUBLE PRECISION)
  - `priority_rationale` (JSONB)
  - `embedding_vector` (JSONB / float array for similarity)
  - `raw_status` (VARCHAR(24) NOT NULL)
  - `created_at`
- **Indexes:** `idx_ai_analyses_complaint_latest` (`complaint_id`, `is_latest`).

### 3.7 `duplicate_matches`
- **Purpose:** Links a new complaint to potential nearby duplicate complaints for officer review.
- **Columns:**
  - `id` (UUID PK)
  - `complaint_id` (UUID FK -> `complaints.id` ON DELETE CASCADE)
  - `candidate_complaint_id` (UUID FK -> `complaints.id` ON DELETE CASCADE)
  - `distance_meters` (DOUBLE PRECISION NOT NULL)
  - `text_similarity` (DOUBLE PRECISION NOT NULL)
  - `combined_score` (DOUBLE PRECISION NOT NULL)
  - `match_level` (VARCHAR(24) NOT NULL — `possible` or `strong`)
  - `review_status` (VARCHAR(24) NOT NULL DEFAULT `'pending_review'` — `pending_review`, `confirmed`, `dismissed`)
  - `reviewed_by` (UUID FK -> `users.id` NULLABLE)
  - `reviewed_at` (TIMESTAMPTZ NULLABLE)
  - `created_at`
- **Constraints:** `CHECK (complaint_id <> candidate_complaint_id)`, `UNIQUE (complaint_id, candidate_complaint_id)`.

### 3.8 `complaint_assignments`
- **Purpose:** Tracks assignment of complaints to field staff/teams.
- **Columns:** `id` (UUID PK), `complaint_id` (UUID FK -> `complaints.id`), `assigned_to` (UUID FK -> `users.id` NOT NULL), `assigned_by` (UUID FK -> `users.id` NOT NULL), `team_name` (VARCHAR(100)), `notes` (TEXT), `is_active` (BOOLEAN DEFAULT TRUE), `assigned_at` (TIMESTAMPTZ), `unassigned_at` (TIMESTAMPTZ NULLABLE).
- **Indexes:** `idx_assignments_complaint_active` (`complaint_id`, `is_active`), `idx_assignments_assigned_to`.

### 3.9 `complaint_status_history`
- **Purpose:** Immutable audit log of every status transition.
- **Columns:** `id` (UUID PK), `complaint_id` (UUID FK -> `complaints.id` ON DELETE CASCADE), `previous_status` (VARCHAR(32) NULLABLE), `new_status` (VARCHAR(32) NOT NULL), `changed_by` (UUID FK -> `users.id` NOT NULL), `note` (TEXT), `created_at` (TIMESTAMPTZ NOT NULL).
- **Indexes:** `idx_status_history_complaint_created` (`complaint_id`, `created_at`).

### 3.10 `resolution_evidence`
- **Purpose:** Field work notes and after-repair photographs uploaded by field staff or officers.
- **Columns:** `id` (UUID PK), `complaint_id` (UUID FK -> `complaints.id` ON DELETE CASCADE), `uploaded_by` (UUID FK -> `users.id` NOT NULL), `storage_key` (VARCHAR(512) NULLABLE), `content_type` (VARCHAR(64) NULLABLE), `note` (TEXT NOT NULL), `created_at`.

### 3.11 `notifications`
- **Purpose:** In-app notification records for status updates and staff assignments (supports future email/SMS extensions).
- **Columns:** `id` (UUID PK), `user_id` (UUID FK -> `users.id` ON DELETE CASCADE), `complaint_id` (UUID FK -> `complaints.id` NULLABLE), `title` (VARCHAR(160) NOT NULL), `message` (TEXT NOT NULL), `is_read` (BOOLEAN DEFAULT FALSE), `created_at`.
- **Indexes:** `idx_notifications_user_read` (`user_id`, `is_read`).
