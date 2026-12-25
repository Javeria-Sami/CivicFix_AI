# CivicFix AI: An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System

---

## Section 1 — Title Page

- **Official Project Title:** CivicFix AI: An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System
- **Project Name:** CivicFix AI
- **Project Category:** Artificial Intelligence / Generative AI / Civic Technology / Web Application
- **Initial Demonstration Geography:** Peshawar, Khyber Pakhtunkhwa, Pakistan
- **Institution / University:** Institute of Management Sciences (IMSciences), Peshawar
- **Department:** Department of Computer Science
- **Degree / Program:** Computer Science
- **Submitted By:** Javeria Sami
- **Registration Number:** 230301409
- **Supervisor:** Maimoona Khilji
- **Submission Date:** 28 December 2026
- **University Logo:** `[Official University Logo — Not Supplied]`

---

## Section 2 — Declaration and Approval

[Insert the official university declaration format and required signatures before final submission.]

---

## Section 3 — Acknowledgement

Gratitude is extended to **Maimoona Khilji** and the **Department of Computer Science, Institute of Management Sciences (IMSciences), Peshawar** for providing the academic framework for this final-year project.

---

## Section 4 — Abstract

Community infrastructure issues such as potholes, accumulated garbage, water leaks, blocked drains, and damaged streetlights are frequently reported through fragmented channels that lack structured tracking, duplicate detection, and transparent prioritization. **CivicFix AI** is a full-stack, AI-assisted civic complaint management platform designed for ordinary citizens and municipal staff, using Peshawar, Khyber Pakhtunkhwa as its initial demonstration geography. Built with **React, TypeScript, Tailwind CSS, Leaflet, FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL/PostGIS, and the Google Gemini API**, the system enables citizens to submit multimodal complaints (text, optional JPEG/PNG/WebP photo, and map pin) and receive a unique tracking code (`CFX-YYYY-XXXXXX`). On the backend, server-side Gemini models perform structured classification, neutral summarization, visible image evidence extraction, and text embedding generation, paired with a hybrid 250-metre PostGIS + cosine-similarity duplicate candidate detector and a deterministic 0–100 priority scoring engine. Crucially, AI outputs remain **advisory**—authorized human officers review recommendations, confirm or dismiss duplicates, assign field staff, and manage official status transitions. In automated verification, `25` backend/E2E/security `pytest` cases pass against SQLite with mocked Gemini and mocked Supabase REST adapters, `4` frontend schema unit tests pass, `tsc --noEmit` and `vite build` pass with `0` npm vulnerabilities, and real Google Chrome Playwright acceptance passes across Citizen, Officer, Field Staff, and Notification workflows (`0` console errors, `0` HTTP 500s). Live PostgreSQL/PostGIS execution, live Gemini evaluation, live Supabase Storage, and public cloud deployment remain pending external infrastructure provisioning.

---

## Section 5 — Introduction

Effective municipal service delivery relies on timely, accurate communication between residents and maintenance authorities. When citizens encounter everyday infrastructure problems, they need a straightforward, non-technical way to report the issue, attach photographic evidence, pinpoint the location, and follow progress until resolution. Conversely, municipal complaint officers need organized triage queues, duplicate awareness, and explainable urgency indicators rather than unstructured messages. CivicFix AI bridges this gap by combining an accessible, Human-Computer Interaction (HCI)-guided web interface with server-side multimodal AI and deterministic spatial/rule-based triage.

---

## Section 6 — Problem Statement

Traditional community complaint handling often suffers from four structural challenges:
1. **Fragmented Intake:** Reports arrive via phone calls, paper forms, or disconnected messaging channels with inconsistent categories and missing locations.
2. **Lack of Transparency:** Citizens rarely receive a stable reference number or real-time status timeline, reducing public trust.
3. **Duplicate Overload:** Multiple residents reporting the same pothole or overflowing bin create redundant work when nearby reports are not correlated.
4. **Opaque Prioritization:** Without structured triage rules, urgent safety hazards (such as open manholes or main-road flooding) may wait behind routine requests.

*(Note: These are general civic-reporting challenges motivating the system design rather than empirically measured baseline statistics for Peshawar.)*

---

## Section 7 — Project Objectives

1. Provide a guided, mobile-friendly citizen portal for submitting complaints in five initial extensible categories.
2. Support multimodal submissions (text, optional validated photograph up to 5 MB, and Leaflet map pin).
3. Integrate server-side Google Gemini AI for structured category classification, neutral summarization, and visible image evidence extraction.
4. Implement hybrid duplicate candidate detection combining 250m spatial proximity and semantic embedding similarity.
5. Build a transparent, deterministic 0–100 priority recommendation engine (`v1.0`) independent of LLM availability.
6. Enforce role-based access control (RBAC) across four roles (`citizen`, `field_staff`, `complaint_officer`, `authority_admin`) and a six-state complaint lifecycle.
7. Provide interactive privacy-safe community maps and operational authority analytics.

---

## Section 8 — Scope and Limitations

- **In Scope:** Citizen Portal (11 screens), Authority Portal (11 screens), Field Staff mobile resolution queue, FastAPI `/api/v1` backend, 11-entity PostgreSQL/PostGIS schema, private image storage abstraction, server-side Gemini AI pipeline, and deployment manifests (`vercel.json`, `render.yaml`).
- **Out of Scope:** Autonomous dispatch of physical repair crews, guaranteed repair SLAs, autonomous AI merging/rejection without human review, and public exposure of citizen PII.
- **Institutional Scope:** Peshawar is the initial demonstration geography; **no official municipal integration** with Peshawar authorities has been established.
- **Current Environment Limitations:** Docker/PostgreSQL+PostGIS, `GEMINI_API_KEY`, Supabase credentials, and public cloud hosting credentials are not provisioned on the current Windows host.

---

## Section 9 — Background and Related Work

Modern e-governance and smart-city platforms increasingly adopt web-based 311-style reporting portals, Geographic Information Systems (GIS) for spatial hotspot mapping, and Natural Language Processing (NLP) for automated ticket routing. Recent multimodal Large Language Models (LLMs) enable joint reasoning over citizen text and photographs, while dense text embeddings allow semantic similarity comparison beyond exact keyword matching. However, academic and civic AI literature emphasizes **human-in-the-loop (HITL)** governance and **explainable scoring** so probabilistic model outputs assist rather than replace accountable municipal decision-makers.

---

## Section 10 — Existing System and Proposed System

In manual or conventional complaint workflows, staff must manually read every free-text message, inspect attachments, guess whether a similar report already exists nearby, and assign urgency ad hoc. **CivicFix AI** augments this workflow by persisting every complaint immediately, generating structured AI suggestions and summaries, flagging nearby semantic duplicate candidates for officer confirmation, computing an auditable 0–100 priority breakdown, and recording every status change in an immutable audit log. *(No empirical before/after municipal response-time benchmarks are claimed.)*

---

## Section 11 — Requirements Analysis

- **Functional Requirements:** 25 uniquely numbered requirements (`FR-AUTH-001`..`006`, `FR-COMP-001`..`008`, `FR-AI-001`..`006`, `FR-ADMIN-001`..`006`, `FR-MAP-001`..`002`, `FR-ANALYTIC-001`) documented in `docs/SRS.md`.
- **Non-Functional Requirements:** Plain-language usability, WCAG 2.1 AA alignment, non-blocking AI reliability (complaints persist even when Gemini fails), server-side secret isolation, privacy-safe public maps, and responsive layouts (`375px`–`1440px`).
- **Constraints:** External Gemini API dependency and rate limits; probabilistic AI accuracy requiring human review.

---

## Section 12 — User Roles and Workflows

1. **Citizen (`citizen`):** Registers, logs in, submits complaints + optional images + map location, edits own `submitted` complaints, tracks status/history, views privacy-safe community map.
2. **Field Staff (`field_staff`):** Views actively assigned complaints only, transitions `assigned` -> `in_progress`, records field notes and resolution evidence; cannot resolve/reject or view internal AI triage.
3. **Complaint Officer (`complaint_officer`):** Searches/filters all complaints, reviews AI analysis and duplicate candidates (`confirmed`/`dismissed`), overrides category/priority, assigns field staff, transitions official statuses including `resolved` and `rejected`.
4. **Authority Administrator (`authority_admin`):** Full officer capabilities plus staff account/role management and extensible complaint category management.

---

## Section 13 — System Architecture

CivicFix AI uses a three-tier architecture (diagram: `docs/diagrams/system_architecture.mmd`):
- **Presentation Layer (`apps/web`):** React 18 + TypeScript + Vite + Tailwind CSS + TanStack Query + React Hook Form/Zod + Leaflet.
- **Application Layer (`apps/api`):** FastAPI `/api/v1` REST API with layered `endpoints/`, `services/`, `ai/`, `storage/`, `core/`, and `db/`.
- **Persistence & External Services:** PostgreSQL 16 + PostGIS 3.4, private object storage (Local / Supabase Storage), and server-side Google Gemini API (`google-genai`).

---

## Section 14 — Database Design

The normalized schema (`docs/diagrams/database_erd.mmd`) comprises **11 entities** with UUID v4 primary keys and UTC timestamps:
1. `roles` (`citizen`, `field_staff`, `complaint_officer`, `authority_admin`)
2. `users` (unique `email`, Argon2id `password_hash`, `is_active`)
3. `complaint_categories` (5 seeded extensible categories + `default_priority_weight`)
4. `complaints` (`tracking_code`, `Geography(Point, 4326)` `location_geog` with GIST index, `status`, `priority`, `priority_overridden`, `ai_status`)
5. `complaint_images` (private `storage_key`, `content_type`, `file_size_bytes`, `sha256_hash`)
6. `ai_analyses` (versioned `is_latest`, `classification_data`, `image_analysis_data`, `priority_rationale`, `embedding_vector`, `ruleset_version`, `error_message`)
7. `duplicate_matches` (`distance_meters`, `text_similarity`, `combined_score`, `match_level`, `review_status`)
8. `complaint_assignments` (`assigned_to`, `assigned_by`, `is_active`)
9. `complaint_status_history` (immutable audit trail)
10. `resolution_evidence` (field notes + optional photo key)
11. `notifications` (schema table prepared; REST endpoint deferred)

Alembic migrations `0001_initial_schema` and `0002_ai_analysis_metadata` manage schema evolution.

---

## Section 15 — Frontend Design and HCI

The UI follows a unified civic design system: Pure White (`#FFFFFF`) dominant surfaces, Light Grey (`#F4F7FA`) canvas, Deep Navy (`#142B45`) headings/nav, Emerald Green (`#16845B`) primary CTAs, Pale Green (`#E9F4EF`) highlights, Dark Grey (`#344054`) body copy, Amber (`#F0B429`) warnings/medium priority, and Red (`#D94B4B`) critical/error states, with `Inter` typography and `44–48px` touch targets. All 22 screens (11 Citizen + 11 Authority) were evaluated via an **expert heuristic review** against Nielsen's 10 Heuristics and Shneiderman's Eight Golden Rules (`docs/HCI_EVALUATION.md`), ensuring plain-language AI labels and non-colour status badges (icon + text + colour). *(Live participant usability testing has not yet been conducted.)*

---

## Section 16 — Backend Implementation

Built in `apps/api/app/` with FastAPI:
- **Security:** `argon2-cffi` password hashing, `PyJWT` HS256 tokens, `require_roles(...)` RBAC dependencies, production secret validation in `settings.py`.
- **Storage:** `StorageBackend` abstraction supporting `LocalStorageBackend` and `SupabaseStorageBackend`, enforced by Pillow `img.verify()` magic-byte checks (`<= 5 MB`, JPEG/PNG/WebP).
- **Lifecycle:** Transactional state machine (`submitted` -> `under_review` -> `assigned` -> `in_progress` -> `resolved` / `rejected`) with mandatory rejection notes.

---

## Section 17 — AI System Architecture

The `apps/api/app/ai/` package orchestrates multimodal understanding in a non-blocking pipeline (`docs/diagrams/ai_processing_sequence.mmd`):
1. Complaint persists first (`status = submitted`).
2. Optional image analysis extracts visible evidence.
3. Text classification & summarization run with Pydantic JSON schema validation.
4. Text embeddings are generated and passed to hybrid duplicate detection.
5. Deterministic priority scoring computes `0–100` priority regardless of Gemini availability.
6. All AI outputs remain **advisory**; officers retain final override authority.

---

## Section 18 — Complaint Classification

Gemini classifies complaints into the five approved categories: `road_damage`, `garbage_accumulation`, `water_leakage`, `drainage_sewerage`, and `damaged_streetlights`. Responses validate against `ClassificationOutput` (`predicted_category`, `confidence`, `reasoning_summary`, `alternative_category`, `needs_human_review`). Confidence `< 0.75` automatically sets `needs_human_review = True`. Citizen descriptions are never overwritten. *(Illustrative example: "Large pothole near main market" -> `road_damage`.)*

---

## Section 19 — Image Understanding and Summarization

`image_analysis.py` inspects uploaded JPEG/PNG/WebP images (`<= 5 MB`) and returns `ImageAnalysisOutput` (`image_description`, `visible_issue_indicators`, `suggested_category`, `confidence`, `limitations`, `needs_human_review`). Guardrails strictly prohibit inferring hidden underground causes, electrical hazards, or personal identities. `summarization.py` produces a neutral 1–2 sentence summary preserving location landmarks and uncertainty.

---

## Section 20 — Duplicate Detection

`duplicate_detection.py` (`docs/diagrams/duplicate_detection_workflow.mmd`) combines:
- **Spatial Filter:** 250-metre radius over the last 30 days (`ST_DWithin` on PostgreSQL/PostGIS; Haversine Python fallback in SQLite tests).
- **Semantic Similarity:** Cosine similarity on `text-embedding-004` vectors (`>= 0.70` and compatible category).
- **Classification:** `strong` (`<= 75m`, similarity `>= 0.82`, same category) or `possible`.
- **Human Review:** Persisted as `pending_review` in `duplicate_matches`; officers confirm or dismiss via `PATCH /api/v1/duplicates/{match_id}`. Complaints are **never auto-merged**.

---

## Section 21 — Priority Recommendation

`priority.py` implements deterministic scoring (`RULESET_VERSION = "v1.0"`, `0–100` scale):
- Category base weight (`0–25` pts)
- Safety/obstruction keywords (`0–30` pts)
- Nearby duplicate corroboration (`0–20` pts, `+5` per match)
- Visual evidence attached (`0–10` pts)
- Time-unresolved boost (`0–15` pts: `>=24h` = 7, `>=72h` = 15)

Bands: `0–29` `low`, `30–59` `medium`, `60–79` `high`, `80–100` `critical`. Officer overrides (`priority_overridden = True`) are preserved across AI re-runs.

---

## Section 22 — Security and Privacy

Implemented safeguards (`docs/SECURITY_AUDIT.md`): Argon2id hashing, HS256 JWTs, server-side RBAC, private image retrieval via Bearer-authenticated endpoints (`ProtectedImage` Blob URLs), Pillow magic-byte validation, parameterized SQLAlchemy queries, `SYSTEM_GUARDRAIL` prompt-injection defense (treating citizen text as untrusted data), sanitized `CitizenAISummaryOut`, and privacy-safe public maps/tracking (rounded coordinates, zero PII).

---

## Section 23 — Testing Methodology

Automated verification uses `pytest` and FastAPI `TestClient` (`httpx`) against an isolated in-memory SQLite database (`StaticPool`) and temporary local storage (`tmp_path`), with `gemini_client` mocked for deterministic AI unit and pipeline testing. Live PostgreSQL+PostGIS migrations, live Gemini API evaluation, and live browser testing are explicitly separated from mocked/SQLite evidence.

---

## Section 24 — Testing Results

Exact recorded results from Phase 3–6 reports (note: Phase 5 & 6 suites are cumulative supersets of Phase 3, not additive):

| Phase | Verified Result | Limitation |
|---|---|---|
| Phases 3–6 | **22/22** backend/E2E/security tests passed; 22 screens implemented | Live external infra pending |
| Phases 9–12 | Portable Node.js `v22.12.0` build, Chrome Playwright walkthrough, & Notifications API (`/api/v1/notifications*`, Alembic `0003`) | Live PostgreSQL/PostGIS & Gemini pending |
| Phases 13–17 | Infra/security hardening, React Router `7.18.8` + Zod `4.6.7` (`0` npm vulns), **25/25** pytest + **4/4** frontend unit tests + Chrome Playwright (`0` console errors/500s) | Live DB/Gemini/Supabase/Cloud pending |

Offline Alembic SQL compilation (`alembic upgrade head --sql` and `downgrade 0003_notifications_metadata:base --sql`) exited with code `0` for `0001_initial_schema` -> `0002_ai_analysis_metadata` -> `0003_notifications_metadata`.

---

## Section 25 — Results and Discussion

- **Verified Implementation:** Complete FastAPI `/api/v1` backend (including Notifications API), 11-entity ORM, 22-screen React/TS frontend (React Router v7, Zod v4, `0` npm vulnerabilities), and modular AI/priority/duplicate codebase.
- **Automated & Browser Verification:** `25/25` backend pytest cases pass (SQLite + mocked Gemini + mocked Supabase), `4/4` frontend unit tests pass, `tsc --noEmit` & `vite build` pass, and live Chrome Playwright walkthrough + 4 responsive viewports pass (`0` console errors, `0` HTTP 500s, `16` PNG screenshots).
- **Infrastructure-Blocked Functionality:** Live PostgreSQL+PostGIS `ST_DWithin`, live Gemini accuracy evaluation, live Supabase Storage, and public cloud deployment.

---

## Section 26 — Deployment Architecture

Prepared manifests (`docs/diagrams/deployment_architecture.mmd`, `docs/DEPLOYMENT_GUIDE.md`):
- **Frontend:** Vercel (`apps/web/vercel.json` SPA rewrites).
- **Backend:** Render (`render.yaml` running `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
- **Database & Storage:** Managed PostgreSQL 16 + PostGIS 3.4 and private Supabase Storage bucket.
- **Status:** Phase 6 recorded **no live deployment**; no public URLs exist yet.

---

## Section 27 — Challenges and Limitations

1. Host environment lacks Docker/PostgreSQL+PostGIS, `GEMINI_API_KEY`, Supabase credentials, and cloud deployment credentials.
2. Live PostgreSQL/PostGIS spatial execution (`ST_DWithin`) and live Gemini API accuracy evaluation have not yet been performed.
3. Official university logo and official declaration/signature format are not supplied and remain placeholders.

---

## Section 28 — Future Enhancements

- Provision PostgreSQL+PostGIS, Supabase Storage, and `GEMINI_API_KEY` for full live verification and Vercel/Render deployment.
- Add optional email/SMS notification delivery alongside the implemented in-app notifications feed.
- Conduct live Gemini evaluation on an expanded Peshawar dataset and real participant usability testing.
- Add multilingual support (Urdu / Pashto) and explore official municipal integration.

---

## Section 29 — Conclusion and References

CivicFix AI delivers a well-structured, security-conscious, and HCI-guided foundation for multimodal community complaint management, cleanly separating probabilistic AI assistance from deterministic priority rules and human authority decisions. All `25` backend `pytest` cases, `4` frontend unit tests, production Vite build (`0` npm vulnerabilities), and live Chrome Playwright workflows pass locally, while final live cloud verification awaits provisioning PostgreSQL/PostGIS, Gemini, Supabase, and hosting credentials.

### References (IEEE Format — Consulted Technologies & Standards)
1. FastAPI Documentation, "FastAPI Framework," [Online]. Available: https://fastapi.tiangolo.com/
2. SQLAlchemy Documentation, "SQLAlchemy 2.0 Documentation," [Online]. Available: https://docs.sqlalchemy.org/
3. PostGIS Project, "PostGIS Spatial and Geographic Objects for PostgreSQL," [Online]. Available: https://postgis.net/documentation/
4. Google AI for Developers, "Google Gen AI Python SDK (`google-genai`)," [Online]. Available: https://ai.google.dev/
5. React & Vite Documentation, "React 18 and Vite Build Tool," [Online]. Available: https://react.dev/ and https://vite.dev/
6. Leaflet Documentation, "Leaflet — Interactive Maps," [Online]. Available: https://leafletjs.com/
7. J. Nielsen, "10 Usability Heuristics for User Interface Design," Nielsen Norman Group, 1994.
8. B. Shneiderman et al., *Designing the User Interface: Strategies for Effective Human-Computer Interaction*, 6th ed. Pearson, 2016.
9. W3C, "Web Content Accessibility Guidelines (WCAG) 2.1," [Online]. Available: https://www.w3.org/TR/WCAG21/
