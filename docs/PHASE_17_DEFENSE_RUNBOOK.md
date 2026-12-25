# Phase 17 — Final Defense Runbook

**Honest Baseline Framing:** Always state clearly that CivicFix AI runs locally on SQLite + local storage with `AI_ENABLED=false` fallback when `GEMINI_API_KEY` and PostgreSQL/PostGIS are not provisioned, and that Peshawar is a demonstration geography with no live municipal integration.

| Step | Topic | Open / Route | Action | Expected Result | Explain to Examiner | Fallback if Service Unavailable |
|---|---|---|---|---|---|---|
| **A–C** | Intro, Problem, Solution | `deliverables/CivicFix_AI_Final_Presentation.pptx` (Slides 1–4) | Present slides | Clear problem/objectives | Human-in-the-loop AI: AI advises, humans decide | Read from `PRESENTATION_SLIDES_SOURCE.md` |
| **D** | System Architecture | `docs/diagrams/system_architecture.mmd` | Show diagram | 3-tier React → FastAPI → DB/AI/Storage | Separation of concerns & server-only AI keys | Show Slide 7 |
| **E** | Citizen Workflow | `/login` → `/citizen/report` | Log in, submit text + photo + map pin | `CFX-YYYY-XXXXXX` tracking code | 5-step accessible wizard (`<= 5 MB` Pillow check) | Use pre-seeded complaint on `/citizen/complaints` |
| **F** | AI Classification & Priority | `/authority/complaints/:id` | Inspect AI panel | `unavailable` fallback or mocked/live output; deterministic `0–100` priority | Priority (`v1.0`) is deterministic & explainable | Show `AI_ENABLED=false` fallback + `test_ai_unit.py` |
| **G** | Duplicate Detection | `/authority/complaints/:id` | Inspect Duplicate Candidates | `pending_review` candidates (never auto-merged) | 250m `ST_DWithin` + cosine similarity + human review | Show `test_full_mocked_ai_pipeline_duplicates_and_rbac` |
| **H** | Authority Workflow | `/authority/dashboard` → `/authority/complaints/:id` | Override / Assign field staff | Status transitions to `assigned` | Validated 6-state machine & immutable history | Use `08_officer_dashboard.png` / `09_complaint_assignment.png` |
| **I** | Field Staff Workflow | `/authority/resolutions` | Move to `in_progress`, upload evidence | Evidence saved; Officer verifies `resolved` | Separation of duties (Staff cannot self-resolve) | Use `10_field_staff_dashboard.png` / `11_field_staff_resolution.png` |
| **J** | Notifications | `/citizen/notifications` & `/authority/notifications` | View unread badge, click `Mark Read` | Badge decrements; `read_at` UTC set | Transaction-staged per-user isolated feed (`403` cross-user) | Use `15_citizen_notifications.png` |
| **K** | Admin Analytics | `/authority/analytics` | View summary counts | Status/category/priority breakdown | Live SQL aggregates scoped to Officer/Admin | Use `12_admin_analytics.png` |
| **L** | Security & RBAC | `apps/api/tests/integration/test_auth_and_rbac.py` | Explain/show `401`/`403` | Citizen blocked from `/analytics` (`403`) | Argon2id, HS256 JWT, object-level ownership | Run `pytest -v` live |
| **M** | Testing Results | Terminal (`apps/api` & `apps/web`) | Run `pytest -v` & `npm test` | `25/25` backend, `4/4` frontend, `0` npm vulns | Reproducible automated verification | Show `PHASE_17_FINAL_RELEASE_REPORT.md` |
| **N–O** | Limitations & Future Work | Slide 14–15 | Summarize gaps | Honest scope | Live PostGIS, live Gemini key, Supabase, Vercel/Render, Urdu/Pashto | N/A |
