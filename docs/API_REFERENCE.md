# CivicFix AI — API Reference (Phase 3 Implemented Endpoints)

**Base URL:** `/api/v1` | **Interactive Docs:** `/docs` (`/openapi.json`)

| Group | Method | Path | Auth / Role | Purpose |
|---|---|---|---|---|
| System | `GET` | `/health` | Public | App & DB connectivity status (`200` or `503`) |
| System | `GET` | `/api/v1` | Public | API version info |
| Auth | `POST` | `/api/v1/auth/register` | Public | Register `citizen` account |
| Auth | `POST` | `/api/v1/auth/login` | Public | Obtain Bearer JWT + user profile |
| Auth | `POST` | `/api/v1/auth/logout` | Authenticated | Sign out acknowledgement |
| Auth | `GET` | `/api/v1/auth/me` | Authenticated | Current user profile |
| Auth | `POST` | `/api/v1/auth/forgot-password` | Public | Initiate reset (anti-enumeration) |
| Auth | `POST` | `/api/v1/auth/reset-password` | Public | Complete reset with token |
| Users | `GET/PATCH` | `/api/v1/users/me` | Authenticated | Read / update own name & password |
| Users | `GET` | `/api/v1/users` | Officer, Admin | List users (filterable by `?role=`) |
| Users | `POST` | `/api/v1/users/staff` | Admin | Create staff account |
| Users | `PATCH` | `/api/v1/users/{id}` | Admin | Update staff role or `is_active` |
| Categories | `GET` | `/api/v1/categories` | Public | List active complaint categories |
| Categories | `POST/PATCH` | `/api/v1/categories` | Admin | Create / update categories |
| Complaints | `POST` | `/api/v1/complaints` | Citizen | Submit complaint + tracking code |
| Complaints | `GET` | `/api/v1/complaints` | Authenticated | Paginated, filtered, role-scoped list |
| Complaints | `GET` | `/api/v1/complaints/track/{code}` | Public | Privacy-safe tracking lookup |
| Complaints | `GET` | `/api/v1/complaints/{id}` | Owner / Assigned / Officer / Admin | Full complaint detail |
| Complaints | `PATCH` | `/api/v1/complaints/{id}` | Citizen (Owner) | Edit while status is `submitted` |
| Complaints | `PATCH` | `/api/v1/complaints/{id}/override` | Officer, Admin | Override category or priority |
| Lifecycle | `POST` | `/api/v1/complaints/{id}/status` | Field Staff / Officer / Admin | Validated state machine transition |
| Lifecycle | `GET` | `/api/v1/complaints/{id}/history` | Owner / Assigned / Officer / Admin | Chronological status audit trail |
| Assignment | `POST/GET` | `/api/v1/complaints/{id}/assign` | Officer, Admin | Assign to active `field_staff` |
| Images | `POST/GET` | `/api/v1/complaints/{id}/images` | Owner / Authorized | Upload & retrieve private photos |
| Evidence | `POST/GET` | `/api/v1/complaints/{id}/evidence` | Assigned Staff / Officer / Admin | Add & view resolution notes/photos |
| Maps | `GET` | `/api/v1/maps/public` | Public | Privacy-safe rounded markers |
| Maps | `GET` | `/api/v1/maps/authority` | Staff / Officer / Admin | Exact markers + bbox/priority filters |
| Analytics | `GET` | `/api/v1/analytics/summary` | Officer, Admin | Live counts by status/category/priority |
| Notifications | `GET` | `/api/v1/notifications` | Authenticated | Paginated notifications scoped to current user (`?unread_only=`) |
| Notifications | `GET` | `/api/v1/notifications/unread-count` | Authenticated | Unread notification count for current user |
| Notifications | `PATCH` | `/api/v1/notifications/{notification_id}/read` | Authenticated (Owner) | Mark single owned notification as read (`read_at` UTC) |
| Notifications | `PATCH` | `/api/v1/notifications/read-all` | Authenticated | Mark all unread notifications for current user as read |
