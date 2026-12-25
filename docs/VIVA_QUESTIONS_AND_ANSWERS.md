# CivicFix AI — Viva Questions and Answers (42 Q&As)

## Problem, Objectives & Scope
1. **What problem does CivicFix AI solve?** It replaces fragmented, untrackable community complaint channels with a unified reporting, AI-assisted triage, duplicate detection, and resolution tracking platform.
2. **Why is CivicFix AI genuinely AI-based rather than a simple CRUD app or chatbot?** It integrates multimodal Gemini classification, neutral summarization, image evidence extraction, dense text embeddings, and hybrid spatial-semantic duplicate detection directly into the complaint lifecycle.
3. **Why is the deterministic priority engine separate from generative AI?** Priority impacts public safety resource allocation; a deterministic 0–100 ruleset (`v1.0`) is transparent, reproducible, auditable, and continues working even if the LLM API is offline.
4. **Is CivicFix AI officially integrated with Peshawar municipal authorities?** No. Peshawar is the initial demonstration geography for this academic project; no official municipal ERP/dispatch integration is claimed.
5. **What are the five initial complaint categories?** Road Damage and Potholes (`road_damage`), Garbage Accumulation (`garbage_accumulation`), Water Leakage (`water_leakage`), Drainage and Sewerage Problems (`drainage_sewerage`), and Damaged Streetlights (`damaged_streetlights`).
6. **How can new categories be added later?** Categories are stored in the `complaint_categories` database table and managed by `authority_admin` via `/api/v1/categories`, requiring zero code changes.

## AI, Gemini, Embeddings & Duplicate Detection
7. **Which Gemini SDK and models are used?** The official `google-genai` Python SDK (`1.75.0`), configured via `GEMINI_MODEL` (`gemini-2.5-flash`) and `GEMINI_EMBEDDING_MODEL` (`text-embedding-004`).
8. **How do you guarantee structured outputs from Gemini?** We pass `response_mime_type="application/json"` and `response_schema=<PydanticModel>` to `generate_content` and validate the JSON response with `schema.model_validate_json()`.
9. **What happens if Gemini times out or `GEMINI_API_KEY` is missing?** `create_complaint()` commits the complaint first; the pipeline catches `AIUnavailableError`/timeouts, marks `ai_status` as `unavailable` or `failed`, and still runs deterministic priority scoring.
10. **What is `confidence` in `ClassificationOutput`?** A model-reported score in `[0.0, 1.0]`. We explicitly do not treat it as a calibrated probability; anything below `0.75` automatically sets `needs_human_review = True`.
11. **How does image understanding avoid hallucination?** The prompt restricts Gemini to visible maintenance evidence only and prohibits inferring underground causes, electrical hazards, or personal identities.
12. **How do text embeddings work in duplicate detection?** `text-embedding-004` maps complaint text into dense vectors; we compute cosine similarity (`dot / (||a|| * ||b||)`) after checking vector dimensions and finite values.
13. **Why combine PostGIS with embeddings for duplicate detection?** PostGIS `ST_DWithin` (250m) enforces physical proximity using a spatial GIST index, while embeddings capture semantic similarity even when citizens phrase the same issue differently.
14. **What thresholds distinguish `strong` vs `possible` duplicates?** `strong` requires distance `<= 75m`, cosine similarity `>= 0.82`, and identical category; `possible` requires distance `<= 250m`, similarity `>= 0.70`, and compatible category.
15. **Does AI automatically merge duplicate complaints?** Never. Matches are stored as `pending_review` in `duplicate_matches` for a Complaint Officer to confirm or dismiss.
16. **How is prompt injection prevented?** `SYSTEM_GUARDRAIL` instructs Gemini to treat citizen title, description, and address strictly as untrusted data and ignore embedded directives; outputs are schema-validated and cannot execute code/SQL or change complaint status.

## Backend, Database & PostGIS
17. **Why FastAPI and SQLAlchemy 2.x?** FastAPI provides automatic OpenAPI docs, Pydantic v2 validation, and clean dependency injection; SQLAlchemy 2.x provides typed ORM models and Alembic migration support.
18. **Why use UUID primary keys?** UUID v4 IDs prevent sequential ID enumeration across public or API endpoints.
19. **How are geographic coordinates stored in PostgreSQL?** As `Geography(Point, 4326)` in `complaints.location_geog` (`POINT(longitude latitude)`) with a GiST spatial index (`ix_complaints_location_geog`).
20. **How do SQLite unit tests work with PostGIS columns?** `GeographyPoint` (`app/db/types.py`) is a `TypeDecorator` that compiles to `Geography(Point, 4326)` on PostgreSQL and WKT `TEXT` on SQLite, while `duplicate_detection.py` uses Haversine in SQLite tests. We explicitly do not claim SQLite verifies PostGIS.
21. **Why store images in object storage instead of PostgreSQL BLOBs?** Storing binaries in `BYTEA` bloats database backups and memory; storing `storage_key` + metadata in `complaint_images` keeps PostgreSQL fast and scales with Supabase Storage.
22. **What is the complaint status lifecycle?** `submitted` -> `under_review` -> `assigned` -> `in_progress` -> `resolved` (with `rejected` allowed from `submitted`/`under_review` with a mandatory note).
23. **How is status history audited?** Every valid transition writes an immutable row to `complaint_status_history` with `previous_status`, `new_status`, `changed_by`, `note`, and UTC timestamp in the same transaction.

## Security, Auth & RBAC
24. **How are passwords hashed?** Using Argon2id via `argon2-cffi`; plaintext passwords are never stored or returned.
25. **How does JWT authentication work?** `PyJWT` signs HS256 access tokens with `sub`, `role`, `iat`, `exp`, and `type="access"`, validated on every protected route via `get_current_user`.
26. **What are the four roles and how is RBAC enforced?** `citizen`, `field_staff`, `complaint_officer`, and `authority_admin`, enforced server-side via `require_roles(...)` and service-level ownership/assignment checks.
27. **Can a citizen register as an admin?** No. `POST /api/v1/auth/register` hardcodes the `citizen` role; only `authority_admin` can create staff via `POST /api/v1/users/staff`.
28. **Can Field Staff mark a complaint `resolved`?** No. Field Staff can only transition actively assigned complaints to `in_progress` and upload resolution evidence; an officer/admin verifies and marks `resolved`.
29. **How are uploaded images validated against disguised executables?** `validate_and_inspect_image()` uses `Pillow` (`img.verify()`) to inspect actual binary headers (JPEG/PNG/WebP only) and enforces the 5 MB limit.
30. **How are private citizen images served securely?** Through `GET /api/v1/complaints/{id}/images/{image_id}` gated by RBAC/ownership; the frontend fetches them with `Authorization: Bearer` into revocable Blob URLs (`ProtectedImage`).
31. **How does the public map protect citizen privacy?** `GET /api/v1/maps/public` and `/track/{code}` round coordinates to 3 decimal places (~110m) and strip reporter names, emails, and IDs.
32. **How does `Settings` protect production deployments?** `Settings._validate_production_secrets()` aborts startup if `APP_ENV=production` uses weak/dev `JWT_SECRET_KEY` or `civicfix_dev` in `DATABASE_URL`.

## Frontend, HCI & Deployment
33. **What frontend stack is used?** React 18, TypeScript, Vite, Tailwind CSS, Lucide React, React Router v6, TanStack Query v5, React Hook Form, Zod, and Leaflet (`react-leaflet`).
34. **What are the core HCI design tokens?** White (`#FFFFFF`), Light Grey (`#F4F7FA`), Deep Navy (`#142B45`), Emerald Green (`#16845B`), Pale Green (`#E9F4EF`), Dark Grey (`#344054`), Amber (`#F0B429`), Red (`#D94B4B`), and `Inter` font.
35. **How do you ensure accessibility for status indicators?** Status and priority badges never rely on colour alone—every badge pairs colour with a text label and a Lucide icon.
36. **Why use a 5-step wizard for reporting complaints?** It applies progressive disclosure and reduces short-term memory load for non-technical citizens on mobile devices.
37. **How are forms validated on the frontend?** With Zod schemas (`src/schemas/forms.ts`) and React Hook Form, matching backend Pydantic rules.

## Testing, Deployment & Limitations
38. **What tests currently pass?** All 22 `pytest` cases (`test_health.py`, `test_security_and_storage.py`, `test_auth_and_rbac.py`, `test_complaints_lifecycle.py`, `test_ai_unit.py`, `test_ai_pipeline_and_endpoints.py`, `test_e2e_workflows_and_security.py`) pass in `3.47s` on SQLite with mocked Gemini.
39. **Why is frontend build verification marked blocked?** Node.js and npm are not installed on the current Windows host, so `npm install` and `vite build` have not yet been executed.
40. **Why is live Gemini evaluation marked NOT RUN?** No `GEMINI_API_KEY` is configured on the host; we do not present mocked test results as live model accuracy.
41. **How is the project configured for deployment?** `apps/web/vercel.json` handles SPA rewrites for Vercel, and `render.yaml` configures `alembic upgrade head && uvicorn app.main:app` for Render with managed PostgreSQL/PostGIS and Supabase Storage.
42. **What are the next steps to make the system live?** Install Node.js LTS to verify `npm run build`, provision PostgreSQL+PostGIS, Supabase Storage, and `GEMINI_API_KEY`, run `alembic upgrade head`, and deploy to Vercel and Render.
