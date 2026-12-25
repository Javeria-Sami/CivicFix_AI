# CivicFix AI — AI & Duplicate API Reference

**Base Path:** `/api/v1`

| Method | Path | Allowed Roles | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/complaints/{complaint_id}/ai` | `citizen` (owner -> sanitized `CitizenAISummaryOut`), `complaint_officer`, `authority_admin` (full `AIAnalysisOut`). `field_staff` -> `403`. | Retrieve latest AI analysis and priority rationale. |
| `POST` | `/api/v1/complaints/{complaint_id}/ai/reanalyze` | `complaint_officer`, `authority_admin` | Re-run AI pipeline, creating a new versioned `ai_analyses` row while preserving `priority_overridden`. |
| `GET` | `/api/v1/complaints/{complaint_id}/duplicates` | `complaint_officer`, `authority_admin` | List candidate duplicate matches with distance (m), similarity, and match level. |
| `PATCH` | `/api/v1/duplicates/{match_id}` | `complaint_officer`, `authority_admin` | Confirm or dismiss a duplicate candidate (`confirmed` / `dismissed`). |
