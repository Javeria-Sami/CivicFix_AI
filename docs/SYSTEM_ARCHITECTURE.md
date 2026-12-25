# CivicFix AI — System Architecture

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. High-Level Architecture

CivicFix AI follows a modular three-tier web architecture with server-side AI orchestration and spatial database persistence.

```mermaid
flowchart TB
    subgraph Clients["Client Layer (Browser)"]
        CB["Citizen Browser\n(React + TypeScript SPA)"]
        AB["Authority Browser\n(React + TypeScript SPA)"]
    end

    subgraph Frontend["Frontend Hosting (Vercel)"]
        WEB["CivicFix Web App\n(Vite, Tailwind CSS, shadcn/ui, Leaflet, TanStack Query)"]
    end

    subgraph Backend["Backend API (Render / Python FastAPI)"]
        API["FastAPI REST API (/api/v1)"]
        AUTH["Auth & RBAC Layer\n(JWT + Argon2/bcrypt)"]
        COMP["Complaint & Workflow Service"]
        FILE["Image Validation & Storage Service"]
        AI_SVC["AI Orchestrator\n(Classification, Summary, Image, Embeddings)"]
        DUP["Hybrid Duplicate Service\n(PostGIS + Cosine Similarity)"]
        PRIO["Deterministic Priority Engine"]
    end

    subgraph Data["Data & External Services"]
        DB[("PostgreSQL 16 + PostGIS 3.4")]
        OBJ[("Object Storage\n(Supabase Storage / Private Bucket)")]
        GEMINI["Google Gemini API\n(Server-Side Only)"]
        MAP["Map Tile Provider\n(OpenStreetMap / Leaflet)"]
    end

    CB -->|HTTPS| WEB
    AB -->|HTTPS| WEB
    WEB -->|REST JSON + Bearer JWT| API
    WEB -->|Map Tiles| MAP
    API --> AUTH
    API --> COMP
    API --> FILE
    COMP --> AI_SVC
    COMP --> DUP
    COMP --> PRIO
    COMP --> DB
    DUP --> DB
    FILE --> OBJ
    AI_SVC -->|HTTPS + Server API Key| GEMINI
```

---

## 2. Frontend Architecture (`apps/web`)

- **Framework:** React 18+ with TypeScript, bundled by Vite.
- **Styling & Components:** Tailwind CSS + shadcn/ui-compatible accessible primitives implementing the CivicFix AI design tokens.
- **Routing:** `react-router-dom` with public routes, protected Citizen routes (`/citizen/*`), and role-guarded Authority routes (`/authority/*`).
- **Server State:** `@tanstack/react-query` for caching, pagination, optimistic/refetched mutations, and loading/error states.
- **Forms & Validation:** `react-hook-form` + `zod` schemas matching backend Pydantic contracts.
- **Mapping:** `leaflet` / `react-leaflet` for interactive location picking, privacy-safe community maps, and authority hotspot views.
- **Error Handling:** Global error boundary, structured API error banner, and inline form validation messages.

---

## 3. Backend Architecture (`apps/api`)

Layered modular structure separating HTTP transport from business logic and persistence:

- `app/api/routes/` — Thin FastAPI routers (`auth`, `users`, `complaints`, `categories`, `ai`, `assignments`, `analytics`, `maps`).
- `app/core/` — Security utilities (JWT, password hashing), RBAC dependencies, exception handlers, logging.
- `app/schemas/` — Pydantic v2 request/response DTOs and structured AI output schemas.
- `app/models/` — SQLAlchemy 2.x ORM models with PostGIS `Geography` types.
- `app/repositories/` — Data access queries (pagination, PostGIS spatial queries, aggregations).
- `app/services/` — Business logic (`complaint_service`, `auth_service`, `storage_service`, `analytics_service`, `ai/`, `duplicates/`, `priority/`).
- `alembic/` — Versioned database schema migrations.

---

## 4. AI Processing Architecture

1. **Trigger & Isolation:** When a complaint is created, it is persisted **first** in PostgreSQL (`status = submitted`, `ai_status = pending`). AI processing runs safely without risking data loss if the provider fails.
2. **Multimodal Analysis:** `ai_service` sends sanitized complaint text (and optional image bytes) to Google Gemini using structured JSON schema enforcement.
3. **Validation:** Responses are parsed and validated against strict Pydantic schemas (`AIClassificationOutput`, `AIImageAnalysisOutput`). Invalid responses are logged and retried/fallback-handled.
4. **Separation of Concerns:**
   - **AI (Probabilistic):** Category suggestion, subcategory, neutral summary, visible image evidence, text embedding vector.
   - **Deterministic Logic:** PostGIS `ST_DWithin` radius filtering, cosine similarity thresholding for duplicate candidates, and weighted rule-based priority scoring.
   - **Human Authority:** Final category, duplicate confirmation/dismissal, priority override, and status resolution.

---

## 5. Deployment Architecture & Security Boundaries

- **Frontend:** Deployed as static assets on **Vercel** (`VITE_API_BASE_URL` only — zero secrets).
- **Backend:** Deployed as a containerized or Python ASGI service on **Render** (or equivalent), with `GEMINI_API_KEY`, `JWT_SECRET_KEY`, `DATABASE_URL`, and storage credentials injected via environment variables.
- **Database:** Managed PostgreSQL with PostGIS extension enabled.
- **Storage:** Private bucket in Supabase Storage (or equivalent S3-compatible store); backend issues short-lived signed URLs or authenticated proxy streams so private complaint photos are never publicly enumerable.
- **CORS:** Strictly restricted to the deployed frontend origin(s).
