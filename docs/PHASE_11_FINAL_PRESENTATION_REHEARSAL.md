# Phase 11 Final Presentation Rehearsal (8–12 Minutes)

- **0:00–1:30 (Problem & Objectives):** Slides 1–4 — Explain fragmented reporting in Peshawar demo context and CivicFix AI's 4 roles + 5 extensible categories.
- **1:30–3:30 (Citizen UI Demo):** Show `01_landing_page.png` -> `03_citizen_dashboard.png` -> `04_complaint_submission.png` (5-step wizard) -> `05_complaint_details.png` (tracking code & timeline).
- **3:30–5:30 (AI Architecture):** Explain Gemini structured classification, neutral summary, image evidence, 250m + embedding duplicate detection (`pending_review`), and deterministic `0–100` priority (`v1.0`).
- **5:30–8:00 (Authority & Field Staff UI):** Show `08_officer_dashboard.png` -> `06_ai_analysis_fallback.png` -> `09_complaint_assignment.png` -> `10_field_staff_dashboard.png` -> `11_field_staff_resolution.png` -> `12_admin_analytics.png`.
- **8:00–9:30 (Security & Testing):** Explain Argon2id, HS256 JWT, server-side RBAC, Pillow upload checks, `22/22` pytest + `vite build` + Chrome `0` console errors.
- **9:30–11:00 (Limitations & Future Work):** Honestly note local SQLite vs. live PostGIS, mocked vs. live Gemini (`GEMINI_API_KEY`), and future `/notifications` API.
- **Backup Path:** If live servers cannot run on the projector PC, present `deliverables/CivicFix_AI_Final_Presentation.pptx` + `deliverables/evidence/frontend/screenshots/` + `deliverables/evidence/testing/pytest_output.txt`.
