# CivicFix AI — Final Presentation Slide-by-Slide Source (15 Slides)

Styled with the official CivicFix AI palette (`#FFFFFF`, `#142B45`, `#16845B`, `#F4F7FA`, `#344054`).

---

- **Slide 1 — Title:** *CivicFix AI: An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System* | Institute of Management Sciences (IMSciences), Peshawar — Department of Computer Science (`Computer Science`) | Presented by: **Javeria Sami** (`230301409`) | Supervisor: **Maimoona Khilji** | **28 December 2026** | Demonstration Geography: Peshawar, Khyber Pakhtunkhwa, Pakistan.
- **Slide 2 — Problem Statement:** Fragmented complaint intake, zero tracking visibility, duplicate report overload, and opaque prioritization in manual municipal workflows.
- **Slide 3 — Objectives:** Guided citizen reporting, multimodal AI triage, 250m + semantic duplicate detection, explainable deterministic priority (`0–100`), 4-role RBAC, notifications, and geographic visualization.
- **Slide 4 — Proposed Solution:** Accessible web portal for citizens + operational dashboard for municipal staff, with human-in-the-loop AI recommendations.
- **Slide 5 — Main Features:** 5-step reporting wizard, tracking codes (`CFX-YYYY-XXXXXX`), private image upload, privacy-safe community map, officer review/override, field evidence, and per-user notifications.
- **Slide 6 — User Roles & Lifecycle:** `Citizen`, `Field Staff`, `Complaint Officer`, `Authority Admin`; 6-state lifecycle (`submitted` -> `under_review` -> `assigned` -> `in_progress` -> `resolved` / `rejected`).
- **Slide 7 — System Architecture:** React/Vite/Tailwind/Leaflet -> FastAPI `/api/v1` -> PostgreSQL 16 + PostGIS 3.4, Private Storage, Server-Side Google Gemini (`system_architecture.mmd`).
- **Slide 8 — Database Design:** 11 normalized entities with UUID v4 PKs, PostGIS `Geography(Point, 4326)` + single `ix_complaints_location_geog` GIST index, immutable status history, Alembic `0001`–`0003` (`database_erd.mmd`).
- **Slide 9 — AI Architecture:** Non-blocking pipeline (`pending` -> `processing` -> `completed` / `unavailable` / `failed`), Pydantic validation, anti-prompt-injection guardrails.
- **Slide 10 — Classification & Multimodal Understanding:** 5 extensible categories, neutral summarization, visible-evidence-only image analysis (`needs_human_review` when `< 0.75`).
- **Slide 11 — Duplicate Detection & Priority Scoring:** 250m `ST_DWithin` + `text-embedding-004` cosine similarity (`strong` vs `possible`, never auto-merged); deterministic `0–100` priority (`v1.0`).
- **Slide 12 — UI/UX & Live Browser Highlights:** Official palette, `Inter` typography, non-colour status badges, 22 screens (`CIT-01`..`11`, `AUT-01`..`11`), `16` verified Chrome Playwright screenshots across 4 responsive viewports (`1440x900`, `1366x768`, `768x1024`, `390x844`).
- **Slide 13 — Testing & Results:** `25/25` backend `pytest` cases passed (SQLite + mocked Gemini/Supabase), `4/4` frontend unit tests passed, `tsc --noEmit` & `vite build` passed (`0` npm vulnerabilities), offline Alembic SQL verified (`0001`–`0003`).
- **Slide 14 — Limitations & Future Work:** Live PostgreSQL+PostGIS, live `GEMINI_API_KEY` evaluation, live Supabase Storage, Vercel/Render live deploy, Urdu/Pashto support, official municipal integration.
- **Slide 15 — Conclusion:** Complete, modular, security-audited academic platform ready for university defense and live infrastructure provisioning.
