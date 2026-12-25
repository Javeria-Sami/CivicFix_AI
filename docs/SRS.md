# CivicFix AI — Software Requirements Specification (SRS)

**Version:** 1.0 (Phase 1 Baseline)  
**Date:** 2026-12-25  
**Project Title:** CivicFix AI: An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System  
**Initial Demonstration Area:** Peshawar, Khyber Pakhtunkhwa, Pakistan

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the complete functional, non-functional, interface, and constraint requirements for **CivicFix AI**. It serves as the authoritative contract for UI/UX design (Phase 2), backend and database engineering (Phase 3), frontend development (Phase 4), AI integration (Phase 5), and testing/deployment (Phase 6).

### 1.2 Project Scope
CivicFix AI is a web-based civic technology platform that enables citizens to report local municipal infrastructure and sanitation problems via text, optional photographs, and geographic location. Server-side AI (Google Gemini API) and deterministic geospatial/rule-based services assist by classifying issues, generating concise summaries, analyzing uploaded images, detecting potential duplicate reports, and recommending priorities for human review.

**Scope Classification:**
- **Must-Have (Core MVP):** Citizen registration/login, password recovery, complaint submission (text, optional photo, map/GPS location, category), tracking ID generation, complaint history, privacy-safe community map, AI classification & summarization, AI image evidence analysis, hybrid duplicate candidate detection, explainable priority recommendation, authority dashboard, search/filtering, assignment to field staff, status lifecycle & audit trail, resolution notes/evidence, analytics, and public deployment.
- **Optional (Post-MVP if time permits):** Voice-to-text complaint input, email/SMS notifications, advanced predictive heatmaps, multilingual (Urdu/Pashto) UI.
- **Out of Scope:** Autonomous dispatch of physical repair crews, guaranteed repair SLAs, live municipal ERP integration (unless officially authorized), autonomous AI merging or rejection of complaints without human review, and public display of private citizen contact details or exact home addresses.

### 1.3 Definitions and Abbreviations
- **AI:** Artificial Intelligence (Google Gemini API for multimodal understanding and embeddings).
- **RBAC:** Role-Based Access Control.
- **PostGIS:** Spatial database extension for PostgreSQL.
- **SRS:** Software Requirements Specification.
- **HCI:** Human-Computer Interaction.
- **Tracking Code:** Human-readable unique identifier assigned to each complaint (e.g., `CFX-2026-000142`).

### 1.4 Intended Audience
Project supervisors/examiners, software architects, full-stack developers, AI/ML engineers, UI/UX designers, QA engineers, and municipal authority stakeholders.

### 1.5 Document Organization
Section 2 describes the overall product context and user classes; Section 3 specifies uniquely numbered functional requirements; Section 4 defines measurable non-functional requirements; Section 5 documents constraints and limitations.

---

## 2. Overall Description

### 2.1 Product Perspective
CivicFix AI is a standalone full-stack web application consisting of a React/TypeScript SPA (`apps/web`), a Python/FastAPI REST API (`apps/api`), a PostgreSQL/PostGIS relational-spatial database, an object storage service for uploaded images, and a server-side Google Gemini AI adapter.

### 2.2 Product Functions
1. **Citizen Self-Service Portal:** Register, authenticate, submit multimodal complaints, track status updates, view personal history, and explore a privacy-safe community map.
2. **AI Triage & Intelligence:** Propose complaint category, generate neutral summaries, extract visible image evidence, flag nearby similar complaints as duplicate candidates, and compute an explainable priority recommendation.
3. **Authority Operations Portal:** Review incoming complaints, inspect/override AI suggestions, review duplicate candidates, assign complaints to field staff, manage status transitions, record resolution evidence, and monitor analytics.

### 2.3 User Classes (Standardized 4-Role Model)
1. **Citizen (`citizen`):** Ordinary community members reporting and tracking issues.
2. **Field Staff (`field_staff`):** Maintenance personnel viewing assigned tasks, updating work progress, and uploading resolution evidence.
3. **Complaint Officer (`complaint_officer`):** Municipal reviewers who verify complaints, review AI outputs, assign field staff, and manage official status transitions.
4. **Authority Administrator (`authority_admin`):** System supervisors managing staff accounts, complaint categories, overrides, and analytics.

### 2.4 Initial Complaint Categories (Extensible)
1. **Road Damage and Potholes** (`road_damage`)
2. **Garbage Accumulation** (`garbage_accumulation`)
3. **Water Leakage** (`water_leakage`)
4. **Drainage and Sewerage Problems** (`drainage_sewerage`)
5. **Damaged Streetlights** (`damaged_streetlights`)

Categories are stored in a database table (`complaint_categories`) so administrators can add or deactivate categories without code changes.

### 2.5 Operating Environment
- **Client:** Modern desktop and mobile browsers (Chrome, Firefox, Safari, Edge) on Windows, macOS, Android, and iOS.
- **Backend:** Python 3.11+ / FastAPI running on Linux containers (Render or equivalent).
- **Database:** PostgreSQL 16 with PostGIS 3.4+.
- **Initial Geography:** Peshawar, Khyber Pakhtunkhwa, Pakistan (centered around `34.0151° N, 71.5249° E`).

### 2.6 Assumptions and Dependencies
- Users have internet access to reach the web application.
- Google Gemini API key is configured server-side; if unavailable or rate-limited, complaint submission still succeeds with a graceful fallback (`ai_status = pending` or `unavailable`).
- Object storage (Supabase Storage or S3-compatible/local private volume in dev) is available for images.

---

## 3. Functional Requirements

### 3.1 Authentication & User Management (`FR-AUTH`)

| ID | Description | Role(s) | Priority | Acceptance Criteria |
|---|---|---|---|---|
| **FR-AUTH-001** | **Citizen Registration:** Users can create a citizen account with full name, email, and password. | Citizen (Public) | Must-Have | Valid email & strong password (min 8 chars) create an active `citizen` user; duplicate email returns HTTP 409; password is hashed (Argon2/bcrypt), never stored in plaintext. |
| **FR-AUTH-002** | **User Login:** Registered users can authenticate with email and password to receive access/refresh tokens. | All Roles | Must-Have | Valid credentials return JWT access token + role metadata; invalid credentials return HTTP 401 without revealing which field failed. |
| **FR-AUTH-003** | **Logout:** Authenticated users can sign out, clearing client session and revoking/invalidating refresh tokens if used. | All Roles | Must-Have | Protected routes reject requests after logout/token clearance. |
| **FR-AUTH-004** | **Password Recovery:** Users can request a password reset and complete password update via a time-limited token. | All Roles | Must-Have | Reset request returns generic success message (prevents email enumeration); valid non-expired token updates password hash. |
| **FR-AUTH-005** | **Role-Based Access Control (RBAC):** Every protected API endpoint enforces role permissions server-side. | All Roles | Must-Have | Unauthorized role access returns HTTP 403; unauthenticated access returns HTTP 401. |
| **FR-AUTH-006** | **Profile Management:** Authenticated users can view and update their display name and password. | All Roles | Must-Have | Users can update own profile; cannot self-escalate `role_id`. |

### 3.2 Complaint Management (`FR-COMP`)

| ID | Description | Role(s) | Priority | Acceptance Criteria |
|---|---|---|---|---|
| **FR-COMP-001** | **Submit Complaint:** Citizens can submit a complaint with category, description, location (lat/lng + optional address/landmark), and optional photo. | Citizen | Must-Have | Returns HTTP 201 with unique `tracking_code` (e.g., `CFX-2026-XXXXXX`) and initial status `submitted`. |
| **FR-COMP-002** | **Input Validation:** System validates required description (min 10 chars, max 2000 chars), valid coordinates, and valid category. | Citizen | Must-Have | Missing/invalid fields return HTTP 422 with clear, plain-language field errors. |
| **FR-COMP-003** | **Image Upload & Validation:** Citizens can attach up to 3 images (JPEG/PNG/WebP, max 5 MB each). | Citizen | Must-Have | Backend verifies magic bytes/image header (not just MIME/extension), stores in private storage, and rejects invalid/oversized files with HTTP 400/415. |
| **FR-COMP-004** | **Location Selection:** Citizens can select a location via interactive map pin, search/landmark text, or browser geolocation (with consent). | Citizen | Must-Have | Coordinates stored as PostGIS `Geography(Point, 4326)`; manual pin drop works if GPS permission is denied. |
| **FR-COMP-005** | **Edit Rules:** Citizens may edit description/location only while status is `submitted` and before officer review; cannot edit after `under_review`. | Citizen | Must-Have | Attempts to edit after `submitted` return HTTP 409; editing another user's complaint returns HTTP 403. |
| **FR-COMP-006** | **View Own Complaints & Tracking:** Citizens can list their own complaints and track any own complaint by ID or tracking code. | Citizen | Must-Have | Paginated list sorted by newest; detail view shows current status, AI summary, and full status history. |
| **FR-COMP-007** | **Public Tracking Lookup:** Any user with a valid tracking code can view non-personal status summary of that complaint. | Public / Citizen | Must-Have | Returns status, category, approximate area, and timestamps without exposing reporter name, email, or exact private coordinates. |
| **FR-COMP-008** | **Search & Filter Complaints:** Authority staff can search by tracking code/keywords and filter by status, category, priority, date range, and assignment. | Officer, Admin | Must-Have | Paginated results (default 20/page) update accurately for combined filters. |

### 3.3 AI Intelligence (`FR-AI`)

| ID | Description | Role(s) | Priority | Acceptance Criteria |
|---|---|---|---|---|
| **FR-AI-001** | **AI Text Classification:** Gemini classifies complaint text into one of the active categories and optional subcategory. | System / Officer | Must-Have | Returns Pydantic-validated JSON (`suggested_category`, `subcategory`, `confidence`, `reasoning`); staff can override. |
| **FR-AI-002** | **AI Summarization:** Gemini generates a neutral 1–2 sentence summary without inventing facts. | System / Citizen / Staff | Must-Have | Summary stored in `ai_analyses`; displayed in plain language on complaint detail views. |
| **FR-AI-003** | **AI Image Understanding:** When an image is attached, Gemini identifies visible evidence relevant to the issue and flags uncertainty. | System / Officer | Must-Have | Outputs `visible_evidence`, `suggested_category`, `needs_human_review`; never claims certainty on blurry/unrelated images. |
| **FR-AI-004** | **Hybrid Duplicate Detection:** System combines PostGIS radius search, category compatibility, time window, and text embedding cosine similarity. | System / Officer | Must-Have | Candidates exceeding threshold are stored in `duplicate_matches` with `pending_review` status; never auto-merged. |
| **FR-AI-005** | **Priority Recommendation Engine:** Deterministic rule-based scorer combines category weight, safety keywords, severity, duplicate count, and context to suggest priority (`low`, `medium`, `high`, `critical`) with rationale. | System / Officer | Must-Have | Produces transparent factor breakdown + plain-language rationale; officers/admins can override priority. |
| **FR-AI-006** | **Graceful AI Fallback:** If Gemini API times out, errors, or is unconfigured, complaint submission still succeeds. | System | Must-Have | Complaint is saved in `submitted` state; `ai_status` recorded as `failed` or `unavailable`; retryable by staff. |

### 3.4 Authority Operations (`FR-AUTHZ` / `FR-ADMIN`)

| ID | Description | Role(s) | Priority | Acceptance Criteria |
|---|---|---|---|---|
| **FR-ADMIN-001** | **Complaint Review & AI Override:** Officers/Admins can accept or override AI-suggested category and priority. | Officer, Admin | Must-Have | Override updates complaint record and logs actor + timestamp. |
| **FR-ADMIN-002** | **Duplicate Review:** Officers/Admins can confirm or dismiss flagged duplicate candidates. | Officer, Admin | Must-Have | Updates `duplicate_matches.review_status` (`confirmed` / `dismissed`) with reviewer ID and timestamp. |
| **FR-ADMIN-003** | **Assign Field Staff:** Officers/Admins can assign a complaint to a `field_staff` user or team. | Officer, Admin | Must-Have | Creates `complaint_assignments` record, transitions status to `assigned` (if `submitted`/`under_review`), and logs history. |
| **FR-ADMIN-004** | **Status Lifecycle Management:** Authorized roles can transition complaint status according to valid state machine rules. | Officer, Admin, Field Staff | Must-Have | Invalid transitions return HTTP 400; every valid transition creates an immutable `complaint_status_history` row. |
| **FR-ADMIN-005** | **Resolution Notes & Evidence:** Field staff and officers can upload resolution photos and work notes. | Field Staff, Officer, Admin | Must-Have | Evidence stored securely with uploader ID and timestamp; visible on complaint details. |
| **FR-ADMIN-006** | **Staff & Category Management:** Authority Administrators can create/deactivate staff accounts, assign staff roles, and manage complaint categories. | Admin | Must-Have | Only `authority_admin` can access staff/category management endpoints; returns HTTP 403 for other roles. |

### 3.5 Geographic & Analytics (`FR-MAP`, `FR-ANALYTIC`)

| ID | Description | Role(s) | Priority | Acceptance Criteria |
|---|---|---|---|---|
| **FR-MAP-001** | **Community Map:** Citizens and visitors can view privacy-safe complaint markers/clusters filtered by category and status. | Public / Citizen | Must-Have | Public map endpoint rounds/jitters coordinates or returns cluster aggregates and omits all reporter PII. |
| **FR-MAP-002** | **Authority Geographic Intelligence:** Staff can view exact complaint pins, category/status/priority filters, and hotspot clusters. | Officer, Admin, Field Staff | Must-Have | Supports bounding-box/radius PostGIS queries and multi-filter overlays. |
| **FR-ANALYTIC-001** | **Authority Dashboard Analytics:** Display total, pending, in-progress, high-priority, and resolved counts, category distribution, and trend data. | Officer, Admin | Must-Have | Aggregated server-side from live PostgreSQL queries; reflects real-time database state. |

---

## 4. Non-Functional Requirements (Proposed Acceptance Targets)

- **NFR-01 Usability:** Ordinary citizens can submit a complaint in under 3 minutes without technical training; all AI labels use plain language (e.g., *"We identified your problem as Road Damage"*).
- **NFR-02 Accessibility:** WCAG 2.1 AA alignment — keyboard-navigable forms/menus, visible focus rings, semantic HTML labels, minimum 4.5:1 text contrast, and status indicators never conveyed by colour alone (always paired with text + icon).
- **NFR-03 Performance:** Standard paginated API responses under 500 ms (excluding external Gemini API latency); frontend initial bundle load under 3 seconds on standard broadband.
- **NFR-04 Reliability:** 100% of valid complaint submissions persist even if external AI services fail or time out.
- **NFR-05 Security:** Argon2/bcrypt password hashing, JWT bearer auth with server-side RBAC on every endpoint, zero secrets in frontend code, CORS restricted to configured origins, magic-byte upload validation, and parameterized SQLAlchemy queries.
- **NFR-06 Privacy:** Public endpoints and community maps never expose reporter emails, phone numbers, or exact private coordinates.
- **NFR-07 Maintainability:** Clean separation of routes, schemas, services, repositories, and models; typed TypeScript frontend and Pydantic/SQLAlchemy Python backend.
- **NFR-08 Compatibility:** Responsive layouts tested at mobile (`375px`), tablet (`768px`), and desktop (`1280px+`).

---

## 5. Constraints and Limitations

1. **External Gemini API Dependency:** Classification, summarization, image analysis, and embeddings depend on Google Gemini API availability, network connectivity, and free-tier/configured rate limits.
2. **AI Accuracy Limitations:** LLM outputs are probabilistic recommendations and may misclassify ambiguous text or blurry photos; mandatory human review is enforced for final authority decisions.
3. **No Official Municipal Integration:** Peshawar is the initial demonstration geography; the system does not connect to live municipal dispatch or ERP systems unless explicitly integrated later.
4. **Demonstration Data:** Coursework/demonstration testing uses synthetic or explicitly authorized sample data to protect citizen privacy.
