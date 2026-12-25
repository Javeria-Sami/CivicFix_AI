# CivicFix AI — Frontend API Integration

**Version:** 1.2 (Updated Phase 12)  
**Date:** 2026-12-25

---

## 1. Centralized Client (`src/lib/apiClient.ts`)
- Reads `VITE_API_BASE_URL` (defaulting to `http://localhost:8000/api/v1`).
- Injects `Authorization: Bearer <token>` from `sessionStorage` (`civicfix_access_token`).
- Clears stored token on HTTP `401` and parses `{error: {code, message, details}}` into `ApiClientError`.

## 2. Integrated Service Modules
- `src/services/authService.ts`: `/auth/*`, `/users/*`.
- `src/services/complaintsService.ts`: `/categories`, `/complaints`, `/complaints/track/{code}`, `/complaints/{id}`, `/override`, `/status`, `/history`, `/assign`, `/images`, `/evidence`, `/maps/public`, `/maps/authority`, `/analytics/summary`, **Phase 5 `aiService`** (`/complaints/{id}/ai`, `/complaints/{id}/ai/reanalyze`, `/complaints/{id}/duplicates`, `/duplicates/{match_id}`), and **Phase 12 `notificationsService`** (`/notifications`, `/notifications/unread-count`, `/notifications/{id}/read`, `/notifications/read-all`).

## 3. Closed Backend Gap (Phase 12)
- **Notifications API (`/api/v1/notifications*`):** Implemented in Phase 12 with Alembic migration `0003_notifications_metadata`, per-user ownership isolation, lifecycle event staging, and live frontend integration in `CitizenLayout`, `AuthorityLayout`, and `NotificationsPage` (`/citizen/notifications` and `/authority/notifications`).
