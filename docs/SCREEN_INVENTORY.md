# CivicFix AI — Complete Screen Inventory

**Version:** 1.0 (Phase 2 Baseline)  
**Date:** 2026-12-25  
**Total Screens:** 22 (11 Public & Citizen Portal + 11 Authority Portal)

---

## 1. Public & Citizen Portal (11 Screens)

### `CIT-01` — Landing Page (`/`)
- **User Role:** Public / Citizen
- **Purpose:** Introduce CivicFix AI clearly and route visitors to report or track a complaint within seconds.
- **Main Components:** Topbar, Hero section, 3-step "How it works" cards, 5 supported category pills, AI transparency notice, Footer.
- **Primary Action:** `"Report a Problem"` (`/citizen/report` or `/login`).
- **Secondary Actions:** `"Track a Complaint"` (inline tracking code input -> `/track/:code`), `"Sign in"`.
- **Navigation Destination:** `/citizen/report`, `/track/:code`, `/map`, `/login`, `/register`, `/help`.
- **Required Data:** Active categories (`GET /api/v1/categories`).
- **States:** Loading (category skeleton), Empty (fallback static category labels), Error (non-blocking notice), Success (direct navigation).
- **Responsive Behaviour:** Stacked hero CTAs and 1-column cards on `<640px`; 3-column grid on desktop.
- **Accessibility:** Single `<h1>`, high-contrast `#142B45`/`#16845B`, keyboard-accessible nav.

### `CIT-02` — Citizen Login (`/login`)
- **User Role:** Public / Citizen
- **Purpose:** Authenticate citizens cleanly.
- **Main Components:** Centered white card (`440px`), Email input, Password input with visibility toggle, `"Sign in"` button, links to Register & Forgot Password.
- **Primary Action:** `"Sign in"` (`POST /api/v1/auth/login`).
- **Secondary Actions:** `"Create an account"`, `"Forgot password?"`, `"Authority staff? Sign in here"`.
- **Navigation Destination:** `/citizen/dashboard` (or redirect target).
- **Required Data:** Email, Password.
- **States:** Loading (spinner on button), Empty (N/A), Error (plain-language `"Incorrect email or password"` alert), Success (redirect + toast).
- **Responsive Behaviour:** Full-width card with `16px` margin on mobile.
- **Accessibility:** `<label>` bindings, `aria-invalid`, password toggle `aria-label`.

### `CIT-03` — Citizen Registration (`/register`)
- **User Role:** Public
- **Purpose:** Self-service citizen account creation.
- **Main Components:** Name, Email, Password, Confirm Password fields, `"Create Account"` button.
- **Primary Action:** `"Create Account"` (`POST /api/v1/auth/register`).
- **Secondary Actions:** `"Already have an account? Sign in"`.
- **Navigation Destination:** `/citizen/dashboard` or `/login`.
- **Required Data:** `full_name`, `email`, `password`.
- **States:** Loading (button spinner), Error (409 duplicate email / inline Zod rules), Success (confirmation + redirect).
- **Responsive Behaviour:** Single-column `440px` card.
- **Accessibility:** Inline password requirements text linked via `aria-describedby`.

### `CIT-04` — Forgot Password (`/forgot-password`)
- **User Role:** Public / Citizen
- **Purpose:** Request password reset or submit reset token.
- **Main Components:** Email input (Step 1) or Token + New Password (Step 2).
- **Primary Action:** `"Send Reset Instructions"` (`POST /api/v1/auth/forgot-password`).
- **Secondary Actions:** `"Back to Sign in"`.
- **Navigation Destination:** `/login`.
- **Required Data:** `email` (or `token`, `new_password`).
- **States:** Loading (spinner), Error (network/validation), Success (neutral confirmation banner preventing email enumeration).
- **Responsive Behaviour:** Single-column `440px` card.
- **Accessibility:** Clear status announcement via `aria-live="polite"`.

### `CIT-05` — Citizen Dashboard (`/citizen/dashboard`)
- **User Role:** Citizen
- **Purpose:** Provide an uncluttered overview of personal complaint counts and recent activity.
- **Main Components:** Welcome header, `"Report a Problem"` CTA, 4 KPI cards (Total, Pending, In Progress, Resolved), Recent Complaints list.
- **Primary Action:** `"Report a Problem"` (`/citizen/report`).
- **Secondary Actions:** `"View all my complaints"`, click recent complaint row.
- **Navigation Destination:** `/citizen/report`, `/citizen/complaints`, `/citizen/complaints/:id`.
- **Required Data:** `GET /api/v1/complaints?page=1&page_size=5`.
- **States:** Loading (4 card skeletons + 3 row skeletons), Empty (`"You haven't reported any problems yet"` + CTA), Error (retry banner), Success (live counts).
- **Responsive Behaviour:** 2x2 KPI grid on mobile, 4-column on desktop.
- **Accessibility:** Status badges always include icon + text label.

### `CIT-06` — Report a Problem (`/citizen/report`)
- **User Role:** Citizen
- **Purpose:** Guided 5-step multimodal complaint submission.
- **Main Components:** Stepper (`1. Category` -> `2. Details` -> `3. Photo (Optional)` -> `4. Location` -> `5. Review & Submit`), Leaflet map pin picker + `"Use my location"` button, drag/drop + mobile camera upload with preview.
- **Primary Action:** `"Submit Complaint"` (`POST /api/v1/complaints` + optional `POST /images`).
- **Secondary Actions:** `"Back"`, `"Remove photo"`, `"Copy tracking code"` on confirmation.
- **Navigation Destination:** Confirmation view -> `/citizen/complaints/:id`.
- **Required Data:** `GET /api/v1/categories`, GPS/map coordinates.
- **States:** Loading (`"Uploading photo..."` / `"Saving your report..."`), Empty (optional photo area), Error (inline validation, file rejected, GPS denied -> manual map prompt, AI unavailable -> complaint still saved), Success (confirmation card with `CFX-2026-XXXXXX`).
- **Responsive Behaviour:** Full-width step card (`max-width: 720px`); `48px` buttons on mobile; camera capture attribute on file input.
- **Accessibility:** Stepper announces current step; manual map search/pin works without GPS.

### `CIT-07` — My Complaints (`/citizen/complaints`)
- **User Role:** Citizen
- **Purpose:** Searchable, filterable list of the citizen's own complaints.
- **Main Components:** Search bar, Status filter pills, Complaint cards/rows (Tracking ID, Category, Summary/Description, Date, Status badge, View button), Pagination.
- **Primary Action:** `"View Details"` (`/citizen/complaints/:id`).
- **Secondary Actions:** `"Report a Problem"`, clear filters.
- **Navigation Destination:** `/citizen/complaints/:id`, `/citizen/report`.
- **Required Data:** `GET /api/v1/complaints`.
- **States:** Loading (card skeletons), Empty (`"No complaints match your filter"`), Error (retry button), Success (paginated list).
- **Responsive Behaviour:** Stacked cards on mobile/tablet; clean list/table on desktop.
- **Accessibility:** Pagination buttons >= `44px`; clear filter count announcement.

### `CIT-08` — Complaint Details (`/citizen/complaints/:id` & Public `/track/:code`)
- **User Role:** Citizen (own) / Public (tracking code, privacy-safe)
- **Purpose:** Show full complaint status, AI plain-language summary, photo, location, and timeline.
- **Main Components:** Header (Tracking ID + Status + Priority badge), Description, Uploaded Photo, Mini-map, Plain-language AI Summary box (`"We identified your problem as..."`), Chronological Status Timeline, Resolution Notes/Evidence, Edit button (only if `submitted` & owner).
- **Primary Action:** `"Edit Details"` (when `submitted`) or `"Back to My Complaints"`.
- **Secondary Actions:** `"Copy Tracking Code"`.
- **Navigation Destination:** `/citizen/complaints`.
- **Required Data:** `GET /api/v1/complaints/{id}` (or `/track/{code}`), `/history`.
- **States:** Loading (detail skeleton), Empty (no photo / no resolution yet), Error (403/404 friendly message), Success (full timeline).
- **Responsive Behaviour:** 2-column layout on desktop, single-column stack on mobile.
- **Accessibility:** Timeline uses semantic `<ol>` list with timestamps.

### `CIT-09` — Community Map (`/map`)
- **User Role:** Public / Citizen
- **Purpose:** Privacy-safe geographic overview of community issues in Peshawar.
- **Main Components:** Leaflet map with clustered/rounded markers, Category filter, Status filter, Legend, Marker summary drawer (no PII).
- **Primary Action:** Filter markers / inspect marker summary.
- **Secondary Actions:** `"Report a Problem in this Area"`.
- **Navigation Destination:** `/citizen/report`, `/track/:code`.
- **Required Data:** `GET /api/v1/maps/public`.
- **States:** Loading (map overlay spinner), Empty (`"No public reports in this area/filter"`), Error (map tile/API fallback banner), Success (interactive markers).
- **Responsive Behaviour:** Full-bleed map with collapsible filter drawer on mobile.
- **Accessibility:** Keyboard-accessible filter controls and visible legend outside map canvas.

### `CIT-10` — User Profile (`/citizen/profile`)
- **User Role:** Citizen
- **Purpose:** Manage display name and change password.
- **Main Components:** Profile form (`full_name`, read-only `email` & `role`), Change Password form.
- **Primary Action:** `"Save Changes"` (`PATCH /api/v1/users/me`).
- **Secondary Actions:** `"Sign Out"`.
- **Navigation Destination:** `/citizen/dashboard`.
- **Required Data:** `GET /api/v1/users/me`.
- **States:** Loading (form skeleton), Error (inline validation), Success (toast `"Profile updated"`).
- **Responsive Behaviour:** Single-column `600px` form.
- **Accessibility:** Explicit labels and confirmation feedback.

### `CIT-11` — Help & Support (`/help`)
- **User Role:** Public / Citizen
- **Purpose:** Plain-language guide on reporting, photo tips, location selection, and tracking.
- **Main Components:** FAQ accordion, 4 visual step-by-step cards, Privacy & AI disclaimer section.
- **Primary Action:** `"Report a Problem"`.
- **Secondary Actions:** `"Track a Complaint"`.
- **Navigation Destination:** `/citizen/report`, `/`.
- **Required Data:** Static help content.
- **States:** Static render (no blocking network state).
- **Responsive Behaviour:** Single-column readable accordion (`max-width: 800px`).
- **Accessibility:** Native `<button>` / ARIA `aria-expanded` on accordions.

---

## 2. Authority Portal (11 Screens)

### `AUT-01` — Authority Login (`/authority/login`)
- **User Role:** Field Staff, Complaint Officer, Authority Admin
- **Purpose:** Dedicated sign-in portal for municipal staff.
- **Main Components:** Deep Navy branded header badge (`"Authority Operations Portal"`), Email/Password form, `"Sign in"` button.
- **Primary Action:** `"Sign in"` (`POST /api/v1/auth/login`).
- **Secondary Actions:** `"Citizen Portal"` link.
- **Navigation Destination:** `/authority/dashboard` (or `/authority/resolutions` for Field Staff).
- **Required Data:** Email, Password (validates staff role on backend).
- **States:** Loading (spinner), Error (401/403 `"Staff access required"`), Success (redirect).
- **Responsive Behaviour:** Centered `440px` card.
- **Accessibility:** Same accessible form rules as `CIT-02`.

### `AUT-02` — Authority Dashboard (`/authority/dashboard`)
- **User Role:** Complaint Officer, Authority Admin (Field Staff sees assigned summary)
- **Purpose:** Operational overview of complaint volume, urgency, category breakdown, and recent activity.
- **Main Components:** 5 KPI cards (Total, Pending/Submitted, High/Critical, In Progress, Resolved), Category Distribution chart, Trend chart, Recent Submissions table, Geographic Hotspot preview.
- **Primary Action:** `"Review Pending Complaints"` (`/authority/complaints?status=submitted`).
- **Secondary Actions:** Click chart/KPI to filter complaints.
- **Navigation Destination:** `/authority/complaints`, `/authority/map`, `/authority/analytics`.
- **Required Data:** `GET /api/v1/analytics/summary`, `GET /api/v1/complaints?page_size=5`.
- **States:** Loading (KPI + chart skeletons), Empty (`"No complaints recorded yet"`), Error (retry banner), Success (live metrics).
- **Responsive Behaviour:** Persistent sidebar on desktop; drawer on `<1024px`; 2-col KPIs on tablet, 1-col on mobile.
- **Accessibility:** Charts paired with accessible summary table/values.

### `AUT-03` — Complaint Management (`/authority/complaints`)
- **User Role:** Complaint Officer, Authority Admin, Field Staff (assigned only)
- **Purpose:** Search, filter, sort, and triage all operational complaints.
- **Main Components:** Search input, Filter bar (Status, Category, Priority, Date), Data table (ID, Category, Summary, Location, Date, Priority badge, Status badge, Assignee, Actions), Pagination.
- **Primary Action:** `"Review"` (`/authority/complaints/:id`).
- **Secondary Actions:** Quick-assign modal, Export/Refresh.
- **Navigation Destination:** `/authority/complaints/:id`.
- **Required Data:** `GET /api/v1/complaints`.
- **States:** Loading (table skeleton), Empty (`"No complaints match selected filters"` + Clear Filters), Error (retry banner), Success (paginated rows).
- **Responsive Behaviour:** Horizontal table wrapper or card-row fallback on `<768px`.
- **Accessibility:** Semantic `<table>` with `<th scope="col">` and keyboard-focusable action menus.

### `AUT-04` — Authority Complaint Details (`/authority/complaints/:id`)
- **User Role:** Complaint Officer, Authority Admin, Field Staff (assigned)
- **Purpose:** Comprehensive triage workspace separating Citizen Data, AI Recommendations, and Official Actions.
- **Main Components:** Left pane (Citizen description, photo lightbox, exact map pin, status history); Right pane (AI Recommendation card with `"Needs Human Review"` badge, Duplicate Candidates list, Official Decision panel: Override Category/Priority, Assign Staff, Transition Status, Reject with modal confirmation).
- **Primary Action:** `"Assign Staff"` / `"Update Status"`.
- **Secondary Actions:** `"Override Priority"`, `"Confirm/Dismiss Duplicate"`, `"Re-run AI Analysis"`.
- **Navigation Destination:** `/authority/complaints`, `/authority/assignments`.
- **Required Data:** `GET /complaints/{id}`, `/ai`, `/duplicates`, `/history`.
- **States:** Loading (split-pane skeleton), Empty (no duplicates / no photo), Error (403/404), Success (toast on every mutation).
- **Responsive Behaviour:** 2-column split on desktop; stacked sections on `<1024px`.
- **Accessibility:** Distinct visual border separating `"AI Recommendation"` from `"Official Decision"`.

### `AUT-05` — AI Analysis Review (`/authority/ai-review`)
- **User Role:** Complaint Officer, Authority Admin
- **Purpose:** Queue of complaints flagged with `needs_human_review = true`, `ai_status = unavailable`, or `pending_review` duplicate candidates.
- **Main Components:** Tabbed queue (`Needs Review`, `Duplicate Candidates`, `AI Unavailable`), side-by-side comparison cards, `"Accept"`, `"Override"`, and `"Re-analyze"` actions.
- **Primary Action:** `"Review & Confirm"` / `"Confirm or Dismiss Duplicate"`.
- **Secondary Actions:** `"Re-run AI"`.
- **Navigation Destination:** `/authority/complaints/:id`.
- **Required Data:** `GET /api/v1/complaints` (filtered by AI/duplicate flags).
- **States:** Loading (card skeletons), Empty (`"All AI recommendations have been reviewed"`), Error (retry), Success (updated queue).
- **Responsive Behaviour:** Single-column comparison cards on mobile/tablet.
- **Accessibility:** Confidence and duplicate scores explained in plain text.

### `AUT-06` — Geographic Intelligence (`/authority/map`)
- **User Role:** Complaint Officer, Authority Admin, Field Staff (assigned)
- **Purpose:** Exact-location spatial view of complaints and hotspot clusters in Peshawar.
- **Main Components:** Full-height Leaflet map, Multi-filter sidebar/bar (Category, Status, Priority), Cluster toggle, Slide-over complaint preview drawer.
- **Primary Action:** Inspect cluster / open complaint detail.
- **Secondary Actions:** Filter by priority/status.
- **Navigation Destination:** `/authority/complaints/:id`.
- **Required Data:** `GET /api/v1/maps/authority`.
- **States:** Loading (map spinner), Empty (`"No complaints match map filters"`), Error (fallback banner), Success (clustered pins).
- **Responsive Behaviour:** Collapsible filter bar and bottom sheet on mobile.
- **Accessibility:** Keyboard-operable filter controls and high-contrast map legend.

### `AUT-07` — Assignment Management (`/authority/assignments`)
- **User Role:** Complaint Officer, Authority Admin
- **Purpose:** Track and balance workload across Field Staff members.
- **Main Components:** Staff workload summary cards, Active Assignments table (Staff Member, Complaint ID, Category, Assigned Date, Status, Notes), `"Reassign"` modal.
- **Primary Action:** `"Assign / Reassign Complaint"` (`POST /api/v1/complaints/{id}/assign`).
- **Secondary Actions:** Filter by staff member.
- **Navigation Destination:** `/authority/complaints/:id`.
- **Required Data:** `GET /api/v1/users?role=field_staff`, `GET /api/v1/complaints?status=assigned,in_progress`.
- **States:** Loading (table skeleton), Empty (`"No active assignments"`), Error (retry), Success (toast + updated table).
- **Responsive Behaviour:** Cards on mobile, table on desktop.
- **Accessibility:** Clear staff name + active count labels.

### `AUT-08` — Resolution Management (`/authority/resolutions`)
- **User Role:** Field Staff (assigned), Complaint Officer, Authority Admin
- **Purpose:** Field work queue for updating progress (`assigned` -> `in_progress`), adding work notes, and uploading resolution evidence.
- **Main Components:** Assigned tasks list, Progress update form, Resolution photo upload (`POST /evidence`), Officer `"Mark Resolved"` verification button.
- **Primary Action:** `"Update Progress & Upload Evidence"`.
- **Secondary Actions:** `"Mark Resolved"` (Officer/Admin only).
- **Navigation Destination:** `/authority/complaints/:id`.
- **Required Data:** `GET /api/v1/complaints?status=assigned,in_progress`.
- **States:** Loading (skeleton), Empty (`"No tasks awaiting field resolution"`), Error (upload/network error), Success (evidence preview + status toast).
- **Responsive Behaviour:** Mobile-first layout optimized for field staff on smartphones.
- **Accessibility:** Large `48px` upload and status buttons for outdoor mobile use.

### `AUT-09` — Analytics & Reports (`/authority/analytics`)
- **User Role:** Complaint Officer, Authority Admin
- **Purpose:** Aggregated operational metrics, category/status distributions, and resolution performance indicators.
- **Main Components:** Date range filter, Summary KPIs, Category Bar Chart, Status Donut Chart, Resolution Time Summary table.
- **Primary Action:** Filter date range / inspect breakdown.
- **Secondary Actions:** Print-friendly view.
- **Navigation Destination:** `/authority/complaints`.
- **Required Data:** `GET /api/v1/analytics/summary`.
- **States:** Loading (chart skeletons), Empty (`"Insufficient data for selected period"`), Error (retry), Success (charts + tables).
- **Responsive Behaviour:** 1-column chart stack on mobile/tablet; 2-column grid on desktop.
- **Accessibility:** Every chart accompanied by structured data summary.

### `AUT-10` — Staff Management (`/authority/staff`)
- **User Role:** Authority Admin ONLY (`403` for all others)
- **Purpose:** Create staff accounts (`field_staff`, `complaint_officer`, `authority_admin`), update roles, and activate/deactivate accounts.
- **Main Components:** `"Add Staff Member"` button & modal, Staff table (Name, Email, Role badge, Active status, Actions), Deactivate confirmation dialog.
- **Primary Action:** `"Add Staff Member"` (`POST /api/v1/users/staff`).
- **Secondary Actions:** `"Change Role"`, `"Deactivate / Reactivate"` (`PATCH /api/v1/users/{id}`).
- **Navigation Destination:** N/A (modal workflows).
- **Required Data:** `GET /api/v1/users`.
- **States:** Loading (table skeleton), Empty (`"No staff accounts found"`), Error (409 duplicate email / 403), Success (toast + refreshed list).
- **Responsive Behaviour:** Card list on mobile, table on desktop.
- **Accessibility:** Confirmation dialog before deactivating an account.

### `AUT-11` — Settings & Categories (`/authority/settings`)
- **User Role:** Authority Admin ONLY (`403` for all others)
- **Purpose:** Manage extensible complaint categories (add new categories, edit descriptions, set priority weights, activate/deactivate).
- **Main Components:** Categories table (5 seeded + custom), `"Add Category"` modal, Edit/Toggle active controls.
- **Primary Action:** `"Add Category"` (`POST /api/v1/categories`).
- **Secondary Actions:** `"Edit Category"` (`PATCH /api/v1/categories/{id}`).
- **Navigation Destination:** N/A (in-page modal).
- **Required Data:** `GET /api/v1/categories`.
- **States:** Loading (table skeleton), Empty (N/A — 5 seeded), Error (validation/403), Success (toast).
- **Responsive Behaviour:** Single-column settings container (`max-width: 960px`).
- **Accessibility:** Confirmation before deactivating a category.
