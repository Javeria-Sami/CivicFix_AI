# CivicFix AI — Frontend API Integration

**Version:** 1.1 (Updated Phase 5)  
**Date:** 2026-12-25

---

## 1. Centralized Client (`src/lib/apiClient.ts`)
- Reads `VITE_API_BASE_URL` (defaulting to `http://localhost:8000/api/v1`).
- Injects `Authorization: Bearer <token>` from `sessionStorage` (`civicfix_access_token`).
- Clears stored token on HTTP `401` and parses `{error: {code, message, details}}` into `ApiClientError`.

## 2. Integrated Service Modules
- `src/services/authService.ts`: `/auth/*`, `/users/*`.
- `src/services/complaintsService.ts`: `/categories`, `/complaints`, `/complaints/track/{code}`, `/complaints/{id}`, `/override`, `/status`, `/history`, `/assign`, `/images`, `/evidence`, `/maps/public`, `/maps/authority`, `/analytics/summary`, and **Phase 5 `aiService`** (`/complaints/{id}/ai`, `/complaints/{id}/ai/reanalyze`, `/complaints/{id}/duplicates`, `/duplicates/{match_id}`).

## 3. Remaining Backend Gap
- **Notifications endpoint (`/notifications`):** Table exists in DB, but REST endpoint is not yet exposed; `/citizen/notifications` displays an honest pending state.
