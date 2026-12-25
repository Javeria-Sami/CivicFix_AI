# CivicFix AI — Examiner Viva Question Bank (60 Questions)

**Student:** Javeria Sami (`230301409`) | **IMSciences Peshawar**

---

## A. General Project Questions (Q1–Q6)
1. **What is CivicFix AI?** *Simple:* A web platform for citizens to report civic issues and authorities to resolve them with AI help. *Technical:* A 3-tier React/FastAPI/PostgreSQL-PostGIS system integrating server-side Gemini multimodal AI and deterministic prioritization. *Remember:* Advisory AI + human review.
2. **Why choose Peshawar as the demonstration geography?** *Simple:* To ground the demo in familiar local neighborhoods like University Road and Saddar. *Technical:* Seeded coordinates (`34.0083, 71.5150`, etc.) test 250m PostGIS spatial logic realistically. *Remember:* No official municipal integration is claimed.
3. **Who are the four user roles?** *Simple:* Citizen, Field Staff, Complaint Officer, Authority Admin. *Technical:* Enforced via `roles` table and `permissions.py` RBAC dependencies. *Remember:* Separation of duties.
4. **What are the five complaint categories?** *Simple:* Road damage, garbage, water leakage, drainage/sewerage, damaged streetlights. *Technical:* Stored in `complaint_categories` so Admins can extend them without code changes. *Remember:* Extensible via DB.
5. **What makes CivicFix AI different from a basic chatbot?** *Simple:* It manages full complaint lifecycles, maps, photos, duplicates, and staff assignments. *Technical:* Uses structured JSON schemas, 11 relational tables, RBAC, and deterministic scoring. *Remember:* Not a chatbot.
6. **Is the system deployed publicly?** *Simple:* No, it runs locally; Vercel and Render configs are prepared. *Technical:* `apps/web/vercel.json` and `render.yaml` are verified, public deploy withheld without credentials. *Remember:* Honest deployment status.

## B. Problem Statement & Objectives (Q7–Q12)
7. **What core problem does CivicFix AI solve?** *Simple:* Disconnected complaint intake with no tracking or priority. *Technical:* Centralizes intake, issues `CFX-YYYY-XXXXXX` IDs, detects duplicates, and ranks urgency (`0–100`). *Remember:* Tracking + triage.
8. **How does it help non-technical citizens?** *Simple:* A 5-step guided form with clear labels and icons. *Technical:* WCAG-aligned React Hook Form + Zod wizard with 44px+ touch targets. *Remember:* HCI simplicity.
9. **How does it help municipal officers?** *Simple:* Organizes queues with summaries, duplicates, and priority badges. *Technical:* Authority dashboard + AI review + `GET /api/v1/analytics/summary`. *Remember:* Faster triage.
10. **Why support multimodal input?** *Simple:* Text, photos, and map pins together give clearer evidence than text alone. *Technical:* Combines `description`, Pillow-validated image bytes, and `latitude`/`longitude`. *Remember:* Text + image + location.
11. **What are the six complaint statuses?** *Simple:* Submitted, Under Review, Assigned, In Progress, Resolved, Rejected. *Technical:* Validated state-machine transitions logged in `complaint_status_history`. *Remember:* Immutable audit trail.
12. **Can a citizen track a complaint without logging in?** *Simple:* Yes, using the tracking code. *Technical:* `GET /api/v1/complaints/track/{code}` returns privacy-safe status without reporter PII. *Remember:* Public tracking, private PII.

## C. System Architecture (Q13–Q18)
13. **Describe CivicFix AI's architecture.** *Simple:* Frontend in React, backend in FastAPI, database in PostgreSQL/PostGIS, AI via Gemini. *Technical:* 3-tier REST architecture (`/api/v1`) with layered `endpoints -> services -> models`. *Remember:* Strict separation of concerns.
14. **Why separate `apps/web` and `apps/api`?** *Simple:* Keeps UI and server logic independent. *Technical:* Enables independent scaling (Vercel SPA + Render Python API) and keeps secrets off the browser. *Remember:* Security + modularity.
15. **How does the frontend communicate with the backend?** *Simple:* Via JSON HTTP requests. *Technical:* Centralized `apiRequest()` in `src/lib/apiClient.ts` injecting `Authorization: Bearer <token>`. *Remember:* Single API client.
16. **How are errors formatted across the API?** *Simple:* A consistent JSON error structure. *Technical:* `core/exceptions.py` returns `{"error": {"code", "message", "details"}}` parsed into `ApiClientError`. *Remember:* Uniform error contract.
17. **How does CORS work in CivicFix AI?** *Simple:* Only approved frontend URLs can call the API. *Technical:* `CORSMiddleware` reads `CORS_ORIGINS` parsed via Pydantic `NoDecode` validator. *Remember:* Restricted origins.
18. **Why disable `/docs` in production?** *Simple:* To avoid exposing internal API details publicly. *Technical:* `main.py` sets `docs_url=None`, `redoc_url=None`, `openapi_url=None` when `APP_ENV=production`. *Remember:* Production hardening.

## D. Frontend (Q19–Q24)
19. **Why use TypeScript instead of plain JavaScript?** *Simple:* Catches type bugs before runtime. *Technical:* `tsc --noEmit` verifies `ComplaintOut`, `NotificationOut`, and Zod form types. *Remember:* 0 TypeScript errors.
20. **Why use TanStack Query?** *Simple:* Handles loading, errors, and automatic data refresh. *Technical:* Caches queries like `['notifications']` and invalidates them on mutations. *Remember:* Clean server state.
21. **How does form validation work?** *Simple:* Checks inputs in the browser before submitting. *Technical:* React Hook Form + `@hookform/resolvers` `7.0.29` + Zod `4.6.7` in `src/schemas/forms.ts`. *Remember:* Client + server validation.
22. **Why did you upgrade React Router and Zod in Phase 15?** *Simple:* To fix security advisories. *Technical:* Upgraded `react-router-dom` `6.30.6 -> 7.18.8` and `zod` `3.25.76 -> 4.6.7`, reducing `npm audit` from `3` to `0`. *Remember:* 0 npm vulnerabilities.
23. **How are maps implemented?** *Simple:* Interactive street maps for pinning and viewing complaints. *Technical:* Leaflet + React Leaflet on `ReportProblemPage`, `CommunityMapPage`, and `AuthorityMapPage`. *Remember:* Rounded public pins.
24. **How did you ensure responsive design?** *Simple:* Tested on desktop, laptop, tablet, and phone sizes. *Technical:* Playwright verified `overflow: false` at `1440x900`, `1366x768`, `768x1024`, and `390x844`. *Remember:* 44px+ tap targets.

## E. Backend (Q25–Q30)
25. **Why FastAPI over Flask or Django?** *Simple:* Fast, modern, and validates data automatically. *Technical:* Native Pydantic v2 integration, type hints, and OpenAPI generation. *Remember:* Automatic validation.
26. **How are user-uploaded images handled?** *Simple:* Checked for valid image type/size and stored privately. *Technical:* `storage/base.py` validates `<= 5 MB`, MIME, and Pillow `Image.open()`, then routes to `LocalStorageBackend` or `SupabaseStorageBackend`. *Remember:* Never public by default.
27. **Why use `StorageBackend` abstraction?** *Simple:* Lets us switch between local disk and cloud storage easily. *Technical:* `storage/factory.py` selects `local` or `supabase` via `STORAGE_PROVIDER`. *Remember:* Clean adapter pattern.
28. **Can Field Staff resolve or reject complaints?** *Simple:* No, only Officers/Admins can close them. *Technical:* `complaint_service.py` enforces role transitions so Field Staff move to `in_progress` and upload evidence. *Remember:* Verification guard.
29. **How are notifications triggered?** *Simple:* Automatically when complaints are submitted, assigned, or updated. *Technical:* `stage_notification()` runs inside the active DB transaction in `complaint_service.py`. *Remember:* Atomic with DB commit.
30. **What happens if a user tries to mark another user's notification read?** *Simple:* It is blocked. *Technical:* `notification_service.py` checks `notification.user_id == current_user.id` and raises `403 Forbidden`. *Remember:* Object-level ownership.

## F. Database (Q31–Q36)
31. **How many tables are in the database?** *Simple:* 11 tables. *Technical:* `roles`, `users`, `complaint_categories`, `complaints`, `complaint_images`, `ai_analyses`, `duplicate_matches`, `complaint_assignments`, `complaint_status_history`, `resolution_evidence`, `notifications`. *Remember:* Normalized 3NF-style design.
32. **Why use UUID primary keys instead of auto-increment integers?** *Simple:* Prevents guessing record IDs in URLs. *Technical:* UUID v4 PKs prevent enumeration attacks across `/complaints/{id}` and `/notifications/{id}`. *Remember:* Non-enumerable IDs.
33. **How are locations stored?** *Simple:* Latitude, longitude, and a PostGIS spatial point. *Technical:* `location_geog Geography(Point, 4326)` indexed by `ix_complaints_location_geog` (GiST). *Remember:* Single GiST index.
34. **What are the three Alembic migrations?** *Simple:* Initial schema, AI metadata, and notification metadata. *Technical:* `0001_initial_schema`, `0002_ai_analysis_metadata`, `0003_notifications_metadata`. *Remember:* Verified up/down SQL.
35. **Why keep `ai_analyses` as a separate table with `is_latest`?** *Simple:* To preserve history when an officer re-runs AI. *Technical:* Supports versioned re-analysis via `POST /complaints/{id}/ai/reanalyze` without overwriting history. *Remember:* Auditable AI versions.
36. **Why does `complaint_status_history` exist?** *Simple:* To record every status change with who changed it and when. *Technical:* Append-only audit log of `old_status`, `new_status`, `changed_by`, `note`, `created_at`. *Remember:* Full accountability.

## G. AI & Machine Learning (Q37–Q42)
37. **Which Gemini models are configured?** *Simple:* `gemini-2.5-flash` for text/image and `text-embedding-004` for embeddings. *Technical:* Configured via `GEMINI_MODEL` and `GEMINI_EMBEDDING_MODEL` in `settings.py`. *Remember:* Server-side only.
38. **How is Gemini output kept reliable?** *Simple:* It must match a strict JSON format. *Technical:* `generate_structured()` passes `response_schema=schema` and validates with Pydantic `model_validate_json()`. *Remember:* Bounded retries + validation.
39. **When is `needs_human_review` triggered?** *Simple:* Whenever AI confidence is below `75%` or the description is ambiguous. *Technical:* `classification.py` sets `needs_human_review = result.needs_human_review or (result.confidence < 0.75)`. *Remember:* `0.75` threshold.
40. **Explain the duplicate detection thresholds.** *Simple:* Within 250m and `>= 0.70` similarity; within 75m and `>= 0.82` same-category is `strong`. *Technical:* `combined_score = 0.65 * sim + 0.35 * proximity_score`, stored as `pending_review`. *Remember:* Never auto-merged.
41. **Explain the deterministic priority formula (`v1.0`).** *Simple:* Adds points up to 100 for category, safety words, duplicates, photo, and age. *Technical:* Category (`0–25`) + Safety (`0–30`) + Duplicates (`0–20`) + Image (`0–10`) + Age (`0–15`) → Low/Medium/High/Critical. *Remember:* Works without Gemini.
42. **How do you prevent prompt injection?** *Simple:* Citizen text is marked strictly as untrusted data. *Technical:* `SYSTEM_GUARDRAIL` instructs Gemini to ignore instructions inside citizen title/description. *Remember:* Untrusted input framing.

## H. Security (Q43–Q48)
43. **How are passwords stored?** *Simple:* Hashed with Argon2id, never plaintext. *Technical:* `argon2-cffi` `PasswordHasher` in `core/security.py`. *Remember:* Argon2id.
44. **How do JWTs work in CivicFix AI?** *Simple:* Signed tokens issued on login and checked on every protected request. *Technical:* `HS256` JWTs requiring `sub`, `exp`, `role`, and `type="access"`. *Remember:* Short-lived Bearer tokens.
45. **How do you prevent SQL injection?** *Simple:* By using ORM parameterized queries. *Technical:* SQLAlchemy 2.x `select()` and bound parameters prevent raw SQL concatenation. *Remember:* Parameterized queries.
46. **How are uploaded files secured?** *Simple:* Size limit, MIME check, Pillow verification, and private endpoints. *Technical:* `<= 5 MB`, JPEG/PNG/WebP only, `Image.open()`, served via authenticated API route. *Remember:* No public bucket.
47. **What happens if `APP_ENV=production` has weak settings?** *Simple:* The server refuses to start. *Technical:* `Settings._validate_production_secrets()` rejects dev `JWT_SECRET_KEY`, dev `DATABASE_URL`, and missing Supabase credentials. *Remember:* Fail-fast guardrails.
48. **Are any secrets in the final submission ZIP?** *Simple:* No. *Technical:* Secret scan confirmed `HAS_SECRET_ENV: False` and `.env` excluded. *Remember:* Verified clean.

## I. Testing (Q49–Q54)
49. **How many backend tests exist and what do they cover?** *Simple:* 25 passing tests. *Technical:* Integration & unit tests for auth, RBAC, lifecycle, E2E A–H, notifications, AI fallback, priority, and storage. *Remember:* `25/25` passed.
50. **Why did backend tests use SQLite instead of PostgreSQL?** *Simple:* PostgreSQL and Docker are not installed on this Windows host. *Technical:* SQLite tests API/ORM logic + Haversine fallback, while Alembic offline SQL verifies PostgreSQL/PostGIS DDL. *Remember:* Clearly distinguish SQLite vs Postgres.
51. **How were frontend forms tested?** *Simple:* With automated unit tests and TypeScript checks. *Technical:* `apps/web/tests/forms.test.ts` (`4/4` passed under `node --test`) + `tsc --noEmit` (`0` errors). *Remember:* Zod v4 verified.
52. **How did you test the live UI?** *Simple:* Automated Google Chrome walkthroughs. *Technical:* Playwright `1.66.1` drove Chrome across Citizen, Officer, Field Staff, and Admin workflows (`0` console errors, `0` 500s). *Remember:* Real browser evidence.
53. **How did you test clean reproducibility?** *Simple:* Built the frontend from scratch in an empty folder. *Technical:* `npm ci` + `typecheck` + `build` passed in isolated directory (`1811` modules). *Remember:* `package-lock.json` locked.
54. **What does `npm audit` report?** *Simple:* Zero vulnerabilities. *Technical:* `found 0 vulnerabilities` after React Router v7 and Zod v4 migration. *Remember:* `0` advisories.

## J. Limitations & Future Improvements (Q55–Q60)
55. **What is the biggest technical limitation today?** *Simple:* Live PostgreSQL/PostGIS, Gemini key, and Supabase credentials are not provisioned on this host. *Technical:* Spatial `ST_DWithin` and live Gemini accuracy remain unverified against live cloud services. *Remember:* Be 100% honest.
56. **Can you claim an AI accuracy percentage?** *Simple:* No, because live Gemini evaluation was not run on a labeled dataset. *Technical:* Only mocked schema/pipeline tests ran; we never fabricate accuracy metrics. *Remember:* Never invent metrics.
57. **What happens if the examiner asks for live cloud URLs?** *Simple:* Explain that Vercel/Render manifests are ready, not publicly deployed. *Technical:* `vercel.json` and `render.yaml` are configured and validated locally without paid/public deployment. *Remember:* Handover ready.
58. **Why is there no real municipal integration?** *Simple:* It is a final-year academic demonstration scoped to Peshawar. *Technical:* Connecting to real municipal departments requires official institutional authorization and APIs. *Remember:* Demonstration scope.
59. **What university items remain pending?** *Simple:* Only the official university declaration/signatures and optional logo. *Technical:* Tracked in `docs/USER_INFORMATION_REQUIRED.md`. *Remember:* Not invented.
60. **What are your top three future enhancements?** *Simple:* Live PostGIS/Gemini/cloud deployment, Urdu/Pashto language support, and SMS/email notifications. *Technical:* Plus real participant usability testing and municipal API integration. *Remember:* Practical roadmap.
