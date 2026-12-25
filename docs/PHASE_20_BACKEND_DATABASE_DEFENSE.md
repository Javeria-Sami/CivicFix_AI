# CivicFix AI — Backend & Database Defense Guide

## 1. Database Schema (11 Tables, UUID PKs, UTC Timestamps)
1. `roles` (`citizen`, `field_staff`, `complaint_officer`, `authority_admin`)
2. `users` (`role_id` FK → `roles.id`, Argon2id `password_hash`, `is_active`)
3. `complaint_categories` (`slug`, `name`, `default_priority_weight`, `is_active`)
4. `complaints` (`tracking_code`, `reporter_id` FK, `category_id` FK, `latitude`, `longitude`, `location_geog` `Geography(Point, 4326)` with `ix_complaints_location_geog` GiST index, `status`, `priority`, `ai_status`)
5. `complaint_images` (`complaint_id` FK, `storage_key`, `content_type`, `file_size_bytes`, `sha256_hash`)
6. `ai_analyses` (`complaint_id` FK, `is_latest`, `classification_data`, `image_analysis_data`, `embedding_vector`, `ruleset_version`, `error_message`)
7. `duplicate_matches` (`complaint_id` FK, `candidate_complaint_id` FK, `distance_meters`, `text_similarity`, `combined_score`, `match_level`, `review_status`)
8. `complaint_assignments` (`complaint_id` FK, `assigned_to` FK → `users.id`, `assigned_by` FK)
9. `complaint_status_history` (`complaint_id` FK, `old_status`, `new_status`, `changed_by` FK, `note`)
10. `resolution_evidence` (`complaint_id` FK, `uploaded_by` FK, `storage_key`, `note`)
11. `notifications` (`user_id` FK, `complaint_id` FK nullable, `title`, `message`, `notification_type`, `is_read`, `read_at`)

**Alembic Migrations:** `0001_initial_schema` → `0002_ai_analysis_metadata` → `0003_notifications_metadata` (verified offline via `alembic upgrade head --sql` and `downgrade ...:base --sql`).

## 2. Actual REST API Routes (`/api/v1`)
- **System:** `GET /health`, `GET /api/v1`
- **Auth & Users:** `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`, `GET/PATCH /api/v1/users/me`, `GET /api/v1/users`, `POST /api/v1/users/staff`, `PATCH /api/v1/users/{id}`
- **Categories & Complaints:** `GET/POST/PATCH /api/v1/categories`, `POST/GET /api/v1/complaints`, `GET /api/v1/complaints/track/{code}`, `GET/PATCH /api/v1/complaints/{id}`, `PATCH /api/v1/complaints/{id}/override`, `POST /api/v1/complaints/{id}/status`, `GET /api/v1/complaints/{id}/history`, `POST/GET /api/v1/complaints/{id}/assign`, `POST/GET /api/v1/complaints/{id}/images`, `POST/GET /api/v1/complaints/{id}/evidence`
- **AI, Maps, Analytics & Notifications:** `GET /api/v1/complaints/{id}/ai`, `POST /api/v1/complaints/{id}/ai/reanalyze`, `GET /api/v1/complaints/{id}/duplicates`, `PATCH /api/v1/duplicates/{match_id}`, `GET /api/v1/maps/public`, `GET /api/v1/maps/authority`, `GET /api/v1/analytics/summary`, `GET /api/v1/notifications`, `GET /api/v1/notifications/unread-count`, `PATCH /api/v1/notifications/{notification_id}/read`, `PATCH /api/v1/notifications/read-all`.

## 3. Workflow Examples
1. **Citizen Registration:** `POST /api/v1/auth/register` → hashes password with Argon2id, assigns `citizen` role, returns user profile.
2. **Login:** `POST /api/v1/auth/login` → verifies hash, issues signed `HS256` JWT (`sub`, `role`, `exp`).
3. **Complaint Submission:** `POST /api/v1/complaints` → saves complaint (`submitted`), generates `CFX-YYYY-XXXXXX`, stages `complaint_submitted` notification, runs AI + deterministic priority.
4. **Assignment:** `POST /api/v1/complaints/{id}/assign` → Officer assigns active `field_staff`, transitions status to `assigned`, stages notifications for both assignee and citizen.
5. **Status Update:** `POST /api/v1/complaints/{id}/status` → validates state machine transition, appends `complaint_status_history`, stages `status_changed` notification.
6. **Resolution:** Field Staff uploads proof (`POST /api/v1/complaints/{id}/evidence`) → Officer verifies and closes (`status="resolved"`), staging `complaint_resolved` notification.
