# Phase 16 — Final Demonstration Rehearsal

- **Startup:**
  1. Ensure local demo DB is seeded (`seed_demo.py` or scratch `init_demo_db.py`).
  2. Backend: `uvicorn app.main:app --host 127.0.0.1 --port 8000`
  3. Frontend: `npm run dev -- --host 127.0.0.1 --port 5173`
- **17-Step Rehearsal Sequence:** Intro → Problem → Architecture → Citizen Login → Complaint Submission → Image Evidence → Map Location → AI Classification & Priority → Duplicate Detection → Authority Review → Field Staff Assignment → Status Updates → Notifications → Analytics → Security/RBAC → Limitations → Conclusion.
- **Fallback:** Run `.\.venv\Scripts\python.exe -m pytest -v` (`25/25` passed) and `npm test` (`4/4` passed) while demonstrating `AI_ENABLED=false` graceful fallback in Chrome.
- **Shutdown:** Stop Vite (`Ctrl+C`) and Uvicorn (`Ctrl+C`).
