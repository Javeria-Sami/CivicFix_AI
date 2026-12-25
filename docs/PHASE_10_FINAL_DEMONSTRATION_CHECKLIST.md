# Phase 10 Final Demonstration Checklist (8–12 Minutes)

- **Backend URL:** `http://127.0.0.1:8000` (OpenAPI `/docs`)
- **Frontend URL:** `http://127.0.0.1:5173`
- **Startup Sequence:**
  1. Seed local demo DB (`seed_reference_data` + `seed_demo_data` using `@civicfix.example` accounts).
  2. Start FastAPI: `.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000`
  3. Start Vite: `npm.cmd run dev -- --host 127.0.0.1 --port 5173`
- **Demo Flow (12 Topics):** Problem -> Objectives -> Citizen Submission -> AI Classification/Summary (or `unavailable` fallback) -> Duplicate Detection -> Deterministic Priority (`v1.0`) -> Authority Review -> Field Staff Assignment -> Resolution Evidence -> Security/RBAC (`401`/`403`) -> `22/22` Pytest Evidence -> Honest Limitations.
- **Backup Path:** If Node.js or Gemini is unavailable on the presentation machine, run `.\.venv\Scripts\python.exe -m pytest -v` and demonstrate `deliverables/CivicFix_AI_Final_Presentation.pptx` + `http://127.0.0.1:8000/docs`.
