# Phase 10 Backend Runtime Report

**Date:** 2026-12-25  
**Server Command:** `uvicorn app.main:app --host 127.0.0.1 --port 8000` (with SQLite demo DB & local storage)

---

## Verified Live Endpoints
| Endpoint | Method | Role / Auth | HTTP Status | Observed Result |
|---|---|---|---|---|
| `/health` | `GET` | Public | `200` | Healthy (`database: connected`) |
| `/docs` | `GET` | Public | `200` | OpenAPI Swagger UI served |
| `/api/v1` | `GET` | Public | `200` | API metadata returned |
| `/api/v1/categories` | `GET` | Public | `200` | 5 initial categories returned |
| `/api/v1/maps/public` | `GET` | Public | `200` | Privacy-safe markers returned |
| `/api/v1/auth/login` | `OPTIONS` | CORS Preflight | `200` | `Access-Control-Allow-Origin: http://localhost:5173` |
| `/api/v1/auth/login` | `POST` | 4 Demo Roles | `200` | Bearer JWT returned for `citizen`, `officer`, `staff`, `admin` |
| `/api/v1/complaints` | `POST` | `citizen` | `201` | Created `CFX-2026-2D0758` (`ai_status: unavailable`) |
| `/api/v1/complaints/{id}/images` | `POST` | `citizen` | `201` | PNG validated & stored locally |
| `/api/v1/complaints/{id}/assign` | `POST` | `complaint_officer` | `201` | Assigned to `demo.staff@civicfix.example` |
| `/api/v1/complaints/{id}/status` | `POST` | `field_staff` | `200` | Transitioned to `in_progress` |
| `/api/v1/complaints/{id}/evidence` | `POST` | `field_staff` | `201` | Resolution note persisted |
| `/api/v1/complaints/{id}/status` | `POST` | `complaint_officer` | `200` | Transitioned to `resolved` |
| `/api/v1/analytics/summary` | `GET` | `authority_admin` | `200` | `total_complaints: 8` |
