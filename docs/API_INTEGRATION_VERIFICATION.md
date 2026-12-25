# API Integration Verification Matrix

**Date:** 2026-12-25  
**Base URL:** `/api/v1`

| Frontend Operation | Backend Endpoint | Required Role | Verification Status |
|---|---|---|---|
| Register | `POST /api/v1/auth/register` | Public | **Verified (Backend API test + Static TS match)** |
| Login | `POST /api/v1/auth/login` | Public | **Verified (Backend API test + Static TS match)** |
| Current User | `GET /api/v1/auth/me` | Authenticated | **Verified (Backend API test + Static TS match)** |
| Profile Update | `PATCH /api/v1/users/me` | Authenticated | **Verified (Static TS match)** |
| Staff Management | `GET /users`, `POST /users/staff`, `PATCH /users/{id}` | `authority_admin` | **Verified (Backend API test + Static TS match)** |
| Categories | `GET/POST/PATCH /api/v1/categories` | Public (GET) / Admin | **Verified (Backend API test + Static TS match)** |
| Submit Complaint | `POST /api/v1/complaints` | `citizen` | **Verified (Backend API test + Static TS match)** |
| List / Filter / Search | `GET /api/v1/complaints` | Authenticated (scoped) | **Verified (Backend API test + Static TS match)** |
| Public Tracking | `GET /api/v1/complaints/track/{code}` | Public | **Verified (Backend API test + Static TS match)** |
| Upload / Get Image | `POST/GET /api/v1/complaints/{id}/images` | Owner / Authorized | **Verified (Backend API test + Blob URL fetch)** |
| AI Analysis & Reanalyze | `GET/POST /api/v1/complaints/{id}/ai` | Citizen (sanitized) / Officer / Admin | **Verified (Backend API test + Static TS match)** |
| Duplicate Review | `GET /complaints/{id}/duplicates`, `PATCH /duplicates/{id}` | Officer, Admin | **Verified (Backend API test + Static TS match)** |
| Assign Field Staff | `POST /api/v1/complaints/{id}/assign` | Officer, Admin | **Verified (Backend API test + Static TS match)** |
| Status Transition | `POST /api/v1/complaints/{id}/status` | Field Staff / Officer / Admin | **Verified (Backend API test + Static TS match)** |
| Resolution Evidence | `POST/GET /api/v1/complaints/{id}/evidence` | Assigned Staff / Officer / Admin | **Verified (Backend API test + Static TS match)** |
| Public & Authority Maps | `GET /api/v1/maps/public`, `/maps/authority` | Public / Authority | **Verified (Backend API test + Static TS match)** |
| Analytics Summary | `GET /api/v1/analytics/summary` | Officer, Admin | **Verified (Backend API test + Static TS match)** |
| Notifications Feed | `/api/v1/notifications` | Authenticated | **Not Implemented** (honest pending UI) |
