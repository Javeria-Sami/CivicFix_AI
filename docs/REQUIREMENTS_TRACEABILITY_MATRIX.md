# CivicFix AI — Requirements Traceability Matrix (RTM)

**Version:** 1.0  
**Date:** 2026-12-25

| Req ID | Requirement Summary | User Role(s) | Backend Module / Service | API Endpoint | Database Entity | UI Page | Test Case(s) | Phase |
|---|---|---|---|---|---|---|---|---|
| **FR-AUTH-001** | Citizen Registration | Citizen (Public) | `auth_service` | `POST /api/v1/auth/register` | `users`, `roles` | `/register` | `TC-AUTH-01` | Phase 3, 4 |
| **FR-AUTH-002** | User Login | All Roles | `auth_service` | `POST /api/v1/auth/login` | `users` | `/login`, `/authority/login` | `TC-AUTH-02` | Phase 3, 4 |
| **FR-AUTH-003** | Logout | All Roles | `auth_service` | `POST /api/v1/auth/logout` | `users` | Header / Sidebar | `TC-AUTH-03` | Phase 3, 4 |
| **FR-AUTH-004** | Password Recovery | All Roles | `auth_service` | `POST /api/v1/auth/forgot-password`, `/reset-password` | `users` | `/forgot-password` | `TC-AUTH-04` | Phase 3, 4 |
| **FR-AUTH-005** | Server-Side RBAC | All Roles | `core/security` | All protected routes | `roles`, `users` | Route guards | `TC-SEC-01`, `TC-06` | Phase 3 |
| **FR-AUTH-006** | Profile Management | All Roles | `user_service` | `GET/PATCH /api/v1/users/me` | `users` | `/citizen/profile` | `TC-AUTH-05` | Phase 3, 4 |
| **FR-COMP-001** | Submit Complaint | Citizen | `complaint_service` | `POST /api/v1/complaints` | `complaints`, `complaint_status_history` | `/citizen/report` | `TC-01` | Phase 3, 4 |
| **FR-COMP-002** | Input Validation | Citizen | `schemas/complaint` | `POST /api/v1/complaints` | `complaints` | `/citizen/report` | `TC-02` | Phase 3, 4 |
| **FR-COMP-003** | Image Upload & Validation | Citizen | `storage_service` | `POST /api/v1/complaints/{id}/images` | `complaint_images` | `/citizen/report` | `TC-03` | Phase 3, 4 |
| **FR-COMP-004** | Location Selection | Citizen | `complaint_service` | `POST /api/v1/complaints` | `complaints` (PostGIS) | `/citizen/report` | `TC-COMP-04` | Phase 3, 4 |
| **FR-COMP-005** | Edit Own Submitted Complaint | Citizen | `complaint_service` | `PATCH /api/v1/complaints/{id}` | `complaints` | `/citizen/complaints/:id` | `TC-COMP-05` | Phase 3, 4 |
| **FR-COMP-006** | View Own Complaints & History | Citizen | `complaint_service` | `GET /api/v1/complaints`, `/{id}/history` | `complaints`, `complaint_status_history` | `/citizen/complaints`, `/:id` | `TC-COMP-06` | Phase 3, 4 |
| **FR-COMP-007** | Public Tracking Lookup | Public / Citizen | `complaint_service` | `GET /api/v1/complaints/track/{code}` | `complaints` | `/track/:code` | `TC-COMP-07` | Phase 3, 4 |
| **FR-COMP-008** | Search & Filter Complaints | Officer, Admin | `complaint_service` | `GET /api/v1/complaints` | `complaints` | `/authority/complaints` | `TC-AUTHZ-01` | Phase 3, 4 |
| **FR-AI-001** | AI Text Classification | System / Officer | `services/ai` | `POST /complaints`, `/ai/reanalyze` | `ai_analyses` | `/authority/ai-review` | `TC-AI-01` | Phase 5 |
| **FR-AI-002** | AI Summarization | System / All | `services/ai` | `GET /api/v1/complaints/{id}/ai` | `ai_analyses` | Complaint Detail | `TC-AI-02` | Phase 5 |
| **FR-AI-003** | AI Image Understanding | System / Officer | `services/ai` | `GET /api/v1/complaints/{id}/ai` | `ai_analyses`, `complaint_images` | `/authority/ai-review` | `TC-AI-03` | Phase 5 |
| **FR-AI-004** | Hybrid Duplicate Detection | System / Officer | `services/duplicates` | `GET /api/v1/complaints/{id}/duplicates` | `duplicate_matches` | `/authority/complaints/:id` | `TC-05` | Phase 5 |
| **FR-AI-005** | Priority Recommendation | System / Officer | `services/priority` | `GET /api/v1/complaints/{id}/ai` | `ai_analyses`, `complaints` | `/authority/complaints/:id` | `TC-AI-05` | Phase 5 |
| **FR-AI-006** | Graceful AI Fallback | System | `services/ai` | `POST /api/v1/complaints` | `complaints`, `ai_analyses` | `/citizen/report` | `TC-04` | Phase 5 |
| **FR-ADMIN-001** | Review & Override AI | Officer, Admin | `complaint_service` | `PATCH /api/v1/complaints/{id}/override` | `complaints` | `/authority/complaints/:id` | `TC-ADMIN-01` | Phase 3, 4 |
| **FR-ADMIN-002** | Confirm/Dismiss Duplicates | Officer, Admin | `duplicate_service` | `PATCH /api/v1/duplicates/{match_id}` | `duplicate_matches` | `/authority/complaints/:id` | `TC-ADMIN-02` | Phase 5 |
| **FR-ADMIN-003** | Assign Field Staff | Officer, Admin | `assignment_service` | `POST /api/v1/complaints/{id}/assign` | `complaint_assignments` | `/authority/assignments` | `TC-ADMIN-03` | Phase 3, 4 |
| **FR-ADMIN-004** | Status Lifecycle Updates | Officer, Admin, Field Staff | `complaint_service` | `POST /api/v1/complaints/{id}/status` | `complaints`, `complaint_status_history` | `/authority/complaints/:id` | `TC-07` | Phase 3, 4 |
| **FR-ADMIN-005** | Resolution Notes & Evidence | Field Staff, Officer, Admin | `storage_service` | `POST /api/v1/complaints/{id}/evidence` | `resolution_evidence` | `/authority/resolutions` | `TC-ADMIN-05` | Phase 3, 4 |
| **FR-ADMIN-006** | Staff & Category Management | Authority Admin | `user_service`, `category_service` | `/users/staff`, `/categories` | `users`, `roles`, `complaint_categories` | `/authority/staff`, `/settings` | `TC-ADMIN-06` | Phase 3, 4 |
| **FR-MAP-001** | Privacy-Safe Community Map | Public / Citizen | `map_service` | `GET /api/v1/maps/public` | `complaints` (PostGIS) | `/map` | `TC-MAP-01` | Phase 4, 5 |
| **FR-MAP-002** | Authority Geographic Intel | Officer, Admin, Field Staff | `map_service` | `GET /api/v1/maps/authority` | `complaints` (PostGIS) | `/authority/map` | `TC-MAP-02` | Phase 4, 5 |
| **FR-ANALYTIC-001** | Authority Analytics | Officer, Admin | `analytics_service` | `GET /api/v1/analytics/summary` | `complaints`, `complaint_categories` | `/authority/dashboard`, `/analytics` | `TC-ANA-01` | Phase 3, 4 |
