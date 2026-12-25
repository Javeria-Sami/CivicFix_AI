# CivicFix AI — One-Page Defense Cheat Sheet

**Title:** CivicFix AI: An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System  
**Student:** Javeria Sami (`230301409`) | **Supervisor:** Maimoona Khilji | **IMSciences, Peshawar** (`28 December 2026`)

- **Problem:** Fragmented complaint intake, no tracking codes, duplicate overload, opaque urgency.
- **Solution:** 22-screen React/TS portal + FastAPI backend with advisory multimodal AI, hybrid duplicate flagging, and deterministic priority.
- **4 Roles:** `Citizen` (report/track), `Field Staff` (work/evidence), `Complaint Officer` (triage/assign/resolve), `Authority Admin` (staff/categories/analytics).
- **Stack:** React 18, TypeScript, Vite, Tailwind, React Router `7.18.8`, Zod `4.6.7`, Leaflet | Python `3.13`, FastAPI, SQLAlchemy 2.x, Alembic (`0001`–`0003`), PostgreSQL 16 + PostGIS 3.4 | Google Gemini (`gemini-2.5-flash`, `text-embedding-004`).
- **AI & Priority:** Advisory classification (`< 0.75` → human review), neutral summary, visible-only image analysis, 250m + cosine (`>= 0.70`) duplicate detection (`strong` `<= 75m` & `>= 0.82`, never auto-merged), deterministic `0–100` priority (`v1.0`: Low `0–29`, Med `30–59`, High `60–79`, Crit `80–100`).
- **Database & Security:** 11 tables (UUID PKs, UTC, `Geography(Point, 4326)` + GiST index); Argon2id, HS256 JWT, RBAC, ownership checks, Pillow image validation, prompt guardrails, `0` npm vulnerabilities.
- **Verified Results:** `25/25` backend `pytest` (SQLite + mocked Gemini/Supabase), `4/4` frontend unit tests, `tsc` + `vite build`, offline Alembic SQL, Chrome Playwright across 4 viewports (`0` console errors, `0` 500s).
- **Honest Limitations:** Live PostGIS, live Gemini key, live Supabase, Vercel/Render deploy, and official municipal integration are unverified/unprovisioned.
- **5 Strongest Contributions:** (1) Non-blocking advisory AI + deterministic priority, (2) Hybrid spatial-semantic duplicate detection with human review, (3) Strict 4-role separation of duties + private evidence, (4) Transaction-staged per-user notifications, (5) Full E2E + Chrome Playwright + zero-vulnerability frontend verification.
- **Top 10 Quick Answers:** AI never auto-merges; priority works offline; `Geography` measures meters; `0.75` triggers human review; Field Staff cannot self-resolve; coordinates rounded on public map; Pillow validates magic bytes; Gemini key stays server-side; SQLite tests API logic while Alembic SQL checks Postgres; Peshawar is a demonstration geography.
