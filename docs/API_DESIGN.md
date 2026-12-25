# CivicFix AI — REST API Design Specification

**Version:** 1.0  
**Date:** 2026-12-25  
**Base Path:** `/api/v1`

---

## 1. API Conventions

- **Authentication:** `Authorization: Bearer <jwt_access_token>`
- **Pagination:** Query params `page` (default `1`, min `1`) and `page_size` (default `20`, max `100`). Response envelope:
  ```json
  { "items": [...], "total": 42, "page": 1, "page_size": 20, "total_pages": 3 }
  ```
- **Sorting & Filtering:** `sort_by` (`created_at`, `priority`, `status`) and `sort_order` (`asc`, `desc`).
- **Standard Error Format:**
  ```json
  { "error": { "code": "FORBIDDEN", "message": "You do not have permission to access this complaint.", "details": null } }
  ```

---

## 2. Endpoint Groups

### 2.1 Authentication (`/api/v1/auth`)
| Method | Path | Purpose | Role | Request / Response Summary |
|---|---|---|---|---|
| `POST` | `/auth/register` | Register citizen account | Public | Req: `full_name, email, password` -> 201 `UserOut` |
| `POST` | `/auth/login` | Authenticate user | Public | Req: `email, password` -> 200 `TokenResponse` (JWT + user) |
| `POST` | `/auth/logout` | Invalidate session/refresh token | Authenticated | 200 `{message}` |
| `POST` | `/auth/forgot-password` | Request password reset token | Public | Req: `email` -> 202 generic message |
| `POST` | `/auth/reset-password` | Reset password with token | Public | Req: `token, new_password` -> 200 `{message}` |

### 2.2 Users & Staff (`/api/v1/users`)
| Method | Path | Purpose | Role | Notes |
|---|---|---|---|---|
| `GET` | `/users/me` | Get current user profile | Authenticated | Returns user + role |
| `PATCH` | `/users/me` | Update own name/password | Authenticated | Cannot change `role_id` |
| `GET` | `/users` | List users / filter by role | `authority_admin`, `complaint_officer` | Officers can list `field_staff` for assignment |
| `POST` | `/users/staff` | Create staff account | `authority_admin` | Assigns `field_staff`, `complaint_officer`, or `authority_admin` |
| `PATCH` | `/users/{user_id}` | Update staff role or `is_active` | `authority_admin` | 403 for non-admin |

### 2.3 Categories (`/api/v1/categories`)
| Method | Path | Purpose | Role | Notes |
|---|---|---|---|---|
| `GET` | `/categories` | List active complaint categories | Public | Ordered list of 5+ categories |
| `POST` | `/categories` | Create new category | `authority_admin` | Extensibility support |
| `PATCH` | `/categories/{id}` | Update/deactivate category | `authority_admin` | 404 if not found |

### 2.4 Complaints (`/api/v1/complaints`)
| Method | Path | Purpose | Role | Notes |
|---|---|---|---|---|
| `POST` | `/complaints` | Create complaint (JSON or multipart) | `citizen` | Validates text/coords; generates `tracking_code`; triggers AI |
| `GET` | `/complaints` | List complaints (own for citizen, assigned for field_staff, all for officer/admin) | Authenticated | Supports `status`, `category_id`, `priority`, `q`, `date_from`, `date_to` |
| `GET` | `/complaints/{id}` | Get full complaint detail | Owner / Assigned / Officer / Admin | 403 if unauthorized citizen |
| `GET` | `/complaints/track/{tracking_code}` | Public privacy-safe tracking lookup | Public | Strips reporter PII & exact coordinates |
| `PATCH` | `/complaints/{id}` | Edit description/location | `citizen` (owner) | Only allowed while `status == submitted` |
| `PATCH` | `/complaints/{id}/override` | Override category or priority | `complaint_officer`, `authority_admin` | Logs override reason |

### 2.5 Complaint Images (`/api/v1/complaints/{id}/images`)
| Method | Path | Purpose | Role | Notes |
|---|---|---|---|---|
| `POST` | `/complaints/{id}/images` | Upload 1–3 photos (JPEG/PNG/WebP, <=5MB) | `citizen` (owner) | Magic-byte check; 415 on invalid type |
| `GET` | `/complaints/{id}/images/{image_id}` | Retrieve image or signed URL | Owner / Assigned / Officer / Admin | Private access control |

### 2.6 AI Analysis & Duplicates (`/api/v1/complaints/{id}/ai`, `/duplicates`)
| Method | Path | Purpose | Role | Notes |
|---|---|---|---|---|
| `GET` | `/complaints/{id}/ai` | Get latest AI analysis & priority rationale | Owner (summary) / Officer / Admin | Full details for staff |
| `POST` | `/complaints/{id}/ai/reanalyze` | Re-run AI analysis (e.g., after fallback) | `complaint_officer`, `authority_admin` | Creates new versioned `ai_analyses` row |
| `GET` | `/complaints/{id}/duplicates` | List candidate duplicate matches | `complaint_officer`, `authority_admin` | Includes distance & similarity score |
| `PATCH` | `/duplicates/{match_id}` | Confirm or dismiss duplicate candidate | `complaint_officer`, `authority_admin` | Body: `review_status` (`confirmed`/`dismissed`) |

### 2.7 Assignments, Status History & Resolution Evidence
| Method | Path | Purpose | Role | Notes |
|---|---|---|---|---|
| `POST` | `/complaints/{id}/assign` | Assign complaint to `field_staff` | `complaint_officer`, `authority_admin` | Creates `complaint_assignments`; updates status |
| `POST` | `/complaints/{id}/status` | Transition complaint status | `field_staff` (assigned), `complaint_officer`, `authority_admin` | Enforces state machine; logs `complaint_status_history` |
| `GET` | `/complaints/{id}/history` | Get chronological status history | Owner / Assigned / Officer / Admin | Immutable audit log |
| `POST` | `/complaints/{id}/evidence` | Upload resolution notes & photo | `field_staff` (assigned), `complaint_officer`, `authority_admin` | Stored in `resolution_evidence` |

### 2.8 Geographic Data (`/api/v1/maps`) & Analytics (`/api/v1/analytics`)
| Method | Path | Purpose | Role | Notes |
|---|---|---|---|---|
| `GET` | `/maps/public` | Privacy-safe map markers/clusters | Public | Rounded coordinates; no reporter PII |
| `GET` | `/maps/authority` | Exact pins & hotspot data with filters | `field_staff`, `complaint_officer`, `authority_admin` | Supports bounding box & category/status/priority filters |
| `GET` | `/analytics/summary` | Dashboard counts, category/status breakdown, trends | `complaint_officer`, `authority_admin` | Live SQL aggregations |
