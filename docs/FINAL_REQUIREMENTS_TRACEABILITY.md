# CivicFix AI — Final Requirements Traceability Matrix

**Date:** 2026-12-25  
**Statuses:** `VERIFIED` | `IMPLEMENTED — NOT LIVE VERIFIED` | `MOCK-TESTED` | `PARTIALLY IMPLEMENTED` | `BLOCKED` | `NOT IMPLEMENTED`

| Req ID | Description | Role | Implementation | API Endpoint | DB Entity | Test Case | Final Status |
|---|---|---|---|---|---|---|---|
| **FR-AUTH-001** | Citizen Registration | Citizen | `auth_service.py`, `AuthPages.tsx` | `POST /api/v1/auth/register` | `users`, `roles` | `test_register_login_and_duplicate_rejection` | **VERIFIED** (API/SQLite) |
| **FR-AUTH-002** | User Login | All | `auth_service.py`, `AuthPages.tsx` | `POST /api/v1/auth/login` | `users` | `test_register_login_and_duplicate_rejection` | **VERIFIED** (API/SQLite) |
| **FR-AUTH-003** | Logout | All | `auth.py`, `AuthContext.tsx` | `POST /api/v1/auth/logout` | `users` | `AuthContext` | **IMPLEMENTED — NOT LIVE VERIFIED** (Browser) |
| **FR-AUTH-004** | Password Recovery | All | `auth_service.py`, `AuthPages.tsx` | `/auth/forgot-password`, `/reset-password` | `users` | `test_password_reset_flow` | **VERIFIED** (Token flow; no email SMTP) |
| **FR-AUTH-005** | Server-Side RBAC | All | `dependencies.py`, `permissions.py` | All protected routes | `roles`, `users` | `test_rbac_admin_staff_management_and_escalation_guard` | **VERIFIED** (API/SQLite) |
| **FR-AUTH-006** | Profile Management | All | `auth_service.py`, `CitizenProfilePage.tsx` | `GET/PATCH /api/v1/users/me` | `users` | Static TS + API | **IMPLEMENTED — NOT LIVE VERIFIED** |
| **FR-COMP-001** | Submit Complaint | Citizen | `complaint_service.py`, `ReportProblemPage.tsx` | `POST /api/v1/complaints` | `complaints`, `complaint_status_history` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-COMP-002** | Input Validation | Citizen | `schemas/complaint.py`, `forms.ts` | `POST /api/v1/complaints` | `complaints` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-COMP-003** | Image Upload & Validation | Citizen | `storage/base.py`, `ReportProblemPage.tsx` | `POST /api/v1/complaints/{id}/images` | `complaint_images` | `test_image_validation_magic_bytes_and_size` | **VERIFIED** (Local storage; Supabase pending) |
| **FR-COMP-004** | Location Selection | Citizen | `db/types.py`, `LocationPickerMap.tsx` | `POST /api/v1/complaints` | `complaints` | `test_full_complaint_lifecycle_and_rbac` | **IMPLEMENTED — NOT LIVE VERIFIED** (PostGIS) |
| **FR-COMP-005** | Edit Submitted Complaint | Citizen | `complaint_service.py`, `ComplaintDetailsPage.tsx` | `PATCH /api/v1/complaints/{id}` | `complaints` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-COMP-006** | View Own & History | Citizen | `complaint_service.py`, `MyComplaintsPage.tsx` | `GET /complaints`, `/{id}/history` | `complaints`, `complaint_status_history` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-COMP-007** | Public Tracking Lookup | Public | `complaint_service.py`, `ComplaintDetailsPage.tsx` | `GET /api/v1/complaints/track/{code}` | `complaints` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-COMP-008** | Search & Filter | Officer, Admin | `complaint_service.py`, `AuthorityComplaintsPage.tsx` | `GET /api/v1/complaints` | `complaints` | `test_e2e_workflows_a_through_h_and_security` | **VERIFIED** (API/SQLite) |
| **FR-AI-001** | AI Classification | System/Officer | `ai/classification.py` | `GET/POST /complaints/{id}/ai` | `ai_analyses` | `test_classification_and_ambiguous_review_flag` | **MOCK-TESTED** (Live Gemini pending) |
| **FR-AI-002** | AI Summarization | System/All | `ai/summarization.py` | `GET /complaints/{id}/ai` | `ai_analyses` | `test_summarization_and_image_validation` | **MOCK-TESTED** (Live Gemini pending) |
| **FR-AI-003** | AI Image Understanding | System/Officer | `ai/image_analysis.py` | `GET /complaints/{id}/ai` | `ai_analyses`, `complaint_images` | `test_summarization_and_image_validation` | **MOCK-TESTED** (Live Gemini pending) |
| **FR-AI-004** | Hybrid Duplicate Detection | System/Officer | `ai/duplicate_detection.py` | `GET /complaints/{id}/duplicates` | `duplicate_matches` | `test_full_mocked_ai_pipeline_duplicates_and_rbac` | **MOCK-TESTED** (SQLite Haversine; PostGIS pending) |
| **FR-AI-005** | Priority Recommendation | System/Officer | `ai/priority.py` | `GET /complaints/{id}/ai` | `ai_analyses`, `complaints` | `test_haversine_and_deterministic_priority_boundaries` | **VERIFIED** (Deterministic `v1.0`) |
| **FR-AI-006** | Graceful AI Fallback | System | `ai/pipeline.py`, `complaint_service.py` | `POST /api/v1/complaints` | `complaints`, `ai_analyses` | `test_ai_timeout_preserves_complaint_and_override_is_respected` | **VERIFIED** (Mocked timeout) |
| **FR-ADMIN-001** | Review & Override AI | Officer, Admin | `complaint_service.py`, `AuthorityComplaintDetailPage.tsx` | `PATCH /complaints/{id}/override` | `complaints` | `test_ai_timeout_preserves_complaint_and_override_is_respected` | **VERIFIED** (API/SQLite) |
| **FR-ADMIN-002** | Confirm/Dismiss Duplicates | Officer, Admin | `endpoints/ai.py`, `AuthorityComplaintDetailPage.tsx` | `PATCH /api/v1/duplicates/{match_id}` | `duplicate_matches` | `test_full_mocked_ai_pipeline_duplicates_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-ADMIN-003** | Assign Field Staff | Officer, Admin | `complaint_service.py`, `AuthorityAssignmentsPage.tsx` | `POST /complaints/{id}/assign` | `complaint_assignments` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-ADMIN-004** | Status Lifecycle | Officer, Admin, Staff | `complaint_service.py`, `AuthorityComplaintDetailPage.tsx` | `POST /complaints/{id}/status` | `complaints`, `complaint_status_history` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-ADMIN-005** | Resolution Evidence | Staff, Officer, Admin | `complaint_service.py`, `AuthorityResolutionsPage.tsx` | `POST /complaints/{id}/evidence` | `resolution_evidence` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-ADMIN-006** | Staff & Category Mgmt | Admin | `auth_service.py`, `category_service.py` | `/users/staff`, `/categories` | `users`, `roles`, `complaint_categories` | `test_rbac_admin_staff_management_and_escalation_guard` | **VERIFIED** (API/SQLite) |
| **FR-MAP-001** | Community Map | Public/Citizen | `complaint_service.py`, `CommunityMapPage.tsx` | `GET /api/v1/maps/public` | `complaints` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite; Browser pending) |
| **FR-MAP-002** | Authority Map | Staff, Officer, Admin | `complaint_service.py`, `AuthorityMapPage.tsx` | `GET /api/v1/maps/authority` | `complaints` | `test_e2e_workflows_a_through_h_and_security` | **VERIFIED** (API/SQLite; Browser pending) |
| **FR-ANALYTIC-001** | Authority Analytics | Officer, Admin | `complaint_service.py`, `AuthorityAnalyticsPage.tsx` | `GET /api/v1/analytics/summary` | `complaints`, `complaint_categories` | `test_full_complaint_lifecycle_and_rbac` | **VERIFIED** (API/SQLite) |
| **FR-NOTIF-001** | Notifications Feed | Authenticated | `notification_service.py`, `endpoints/notifications.py`, `CitizenProfilePage.tsx` | `/api/v1/notifications*` | `notifications` | `test_notifications_auth_isolation_pagination_and_lifecycle` | **VERIFIED** (API/SQLite + Chrome UI) |
