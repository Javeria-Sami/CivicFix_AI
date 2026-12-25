# CivicFix AI — Final Presentation Slide-by-Slide Source (15 Slides)

**Tooling Note:** `python-pptx` / PowerPoint CLI tooling is not installed on this host, so `.pptx` binary generation is blocked. Below is the complete 15-slide source specification styled with the official CivicFix AI palette (`#FFFFFF`, `#142B45`, `#16845B`, `#F4F7FA`, `Inter`).

---

- **Slide 1 — Title:** *CivicFix AI: Intelligent Multimodal Community Complaint Classification, Prioritization & Resolution Management* | Peshawar Demonstration Scope | `[Student Name(s)]`, `[Supervisor Name]`, December 2026.
- **Slide 2 — Problem Statement:** Fragmented complaint intake, zero tracking visibility, duplicate report overload, and opaque prioritization in manual municipal workflows.
- **Slide 3 — Objectives:** Guided citizen reporting, multimodal AI triage, 250m + semantic duplicate detection, explainable deterministic priority (`0–100`), 4-role RBAC, and geographic visualization.
- **Slide 4 — Proposed Solution:** Accessible web portal for citizens + operational dashboard for municipal staff, with human-in-the-loop AI recommendations.
- **Slide 5 — Main Features:** 5-step reporting wizard, tracking codes (`CFX-YYYY-XXXXXX`), private image upload, privacy-safe community map, officer review/override, field evidence.
- **Slide 6 — User Roles & Lifecycle:** `Citizen`, `Field Staff`, `Complaint Officer`, `Authority Admin`; 6-state lifecycle (`submitted` -> `under_review` -> `assigned` -> `in_progress` -> `resolved` / `rejected`).
- **Slide 7 — System Architecture:** React/Vite/Tailwind/Leaflet -> FastAPI `/api/v1` -> PostgreSQL 16 + PostGIS 3.4, Private Storage, Server-Side Google Gemini (`system_architecture.mmd`).
- **Slide 8 — Database Design:** 11 normalized entities with UUID v4 PKs, PostGIS `Geography(Point, 4326)` + GIST index, immutable status history (`database_erd.mmd`).
- **Slide 9 — AI Architecture:** Non-blocking pipeline (`pending` -> `processing` -> `completed` / `unavailable` / `failed`), Pydantic validation, anti-prompt-injection guardrails.
- **Slide 10 — Classification & Multimodal Understanding:** 5 extensible categories, neutral summarization, visible-evidence-only image analysis (`needs_human_review` when `< 0.75`).
- **Slide 11 — Duplicate Detection & Priority Scoring:** 250m `ST_DWithin` + `text-embedding-004` cosine similarity (`strong` vs `possible`, never auto-merged); deterministic `0–100` priority (`v1.0`).
- **Slide 12 — UI/UX & Wireframe Highlights:** Official palette, `Inter` typography, non-colour status badges, 22 screens (`CIT-01`..`11`, `AUT-01`..`11`) *(Note: wireframes shown; live browser screenshots pending Node.js build)*.
- **Slide 13 — Testing & Results:** `22/22` backend/E2E/security `pytest` cases passed (`3.47s`, SQLite + mocked Gemini); offline Alembic SQL verified (`0001` & `0002`).
- **Slide 14 — Limitations & Future Work:** Pending Node.js build, live PostgreSQL+PostGIS, live `GEMINI_API_KEY` evaluation, Vercel/Render deploy, `/notifications` API, Urdu/Pashto support.
- **Slide 15 — Conclusion:** Complete, modular, security-audited academic foundation ready for live infrastructure provisioning and demonstration.
