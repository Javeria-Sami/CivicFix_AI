# Phase 14 — Demonstration Runbook

## 1. Local Demo Startup & Safe Reset
1. Re-seed isolated scratch DB (`init_demo_db.py`) or run `apps/api/app/db/seed_demo.py` against a clean local DB (local demo accounts use `@civicfix.example` — never expose production credentials).
2. Start backend: `uvicorn app.main:app --host 127.0.0.1 --port 8000`
3. Start frontend: `npm run dev -- --host 127.0.0.1 --port 5173`

## 2. 15-Step Live Demonstration Sequence
1. Project introduction → 2. Problem statement → 3. System architecture → 4. Citizen registration/login → 5. Complaint submission → 6. Image & location evidence → 7. AI classification & deterministic prioritization → 8. Duplicate detection (`pending_review`) → 9. Authority review → 10. Field staff assignment → 11. Status updates → 12. Notifications & unread badges → 13. Analytics → 14. Security & RBAC → 15. Limitations & future scope.

## 3. Fallback Procedure
If `GEMINI_API_KEY` or PostgreSQL is unavailable during defense, demonstrate `AI_ENABLED=false` graceful fallback in Chrome and run `.\.venv\Scripts\python.exe -m pytest -v` (`25/25` passed).
