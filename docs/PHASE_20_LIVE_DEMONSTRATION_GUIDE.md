# CivicFix AI — Live Demonstration Guide

**Demo Accounts (Local Development Only via `apps/api/app/db/seed_demo.py`):**
- Citizen: `demo.citizen@civicfix.example`
- Complaint Officer: `demo.officer@civicfix.example`
- Field Staff: `demo.staff@civicfix.example`
*(Check `apps/api/app/db/seed_demo.py` locally for dev passwords; never expose passwords in public slides or handouts.)*

---

## 17-Step Live Demonstration Sequence
1. **Start Backend (`apps/api`):** Run `.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000`. *Say:* FastAPI serves `/api/v1` and `/health`.
2. **Start Frontend (`apps/web`):** Run `npm run dev -- --host 127.0.0.1 --port 5173`. *Say:* Vite serves the React/TypeScript SPA.
3. **Open Application (`http://127.0.0.1:5173/`):** Show Landing Page. *Concept:* Accessible civic entry point + public tracking lookup.
4. **Login as Citizen (`/login`):** Sign in with `demo.citizen@civicfix.example`. *Concept:* Argon2id verification + HS256 JWT.
5. **Submit a Complaint (`/citizen/report`):** Complete 5-step wizard (category, description, optional photo, Peshawar map pin, submit). *Concept:* Multimodal intake + `CFX-YYYY-XXXXXX` generation.
6. **Explain AI Analysis & Fallback:** Note `ai_status="unavailable"` when `AI_ENABLED=false` while deterministic `0–100` priority still runs. *Concept:* Graceful non-blocking AI fallback.
7. **Show Complaint Details (`/citizen/complaints/:id`):** Show status badge, timeline, and map location. *Concept:* Transparent citizen tracking.
8. **Show Notifications (`/citizen/notifications`):** Show unread badge and click `Mark Read`. *Concept:* Transaction-staged per-user notification isolation.
9. **Login as Complaint Officer (`/authority/login`):** Sign in with `demo.officer@civicfix.example`. *Concept:* RBAC separation.
10. **Review Complaint (`/authority/complaints/:id`):** Inspect AI panel, deterministic priority factors, and duplicate review UI. *Concept:* Human-in-the-loop oversight.
11. **Assign Field Staff:** Assign `demo.staff@civicfix.example`. *Concept:* State transition (`assigned`) + dual notification staging.
12. **Login as Field Staff (`/authority/login`):** Sign in with `demo.staff@civicfix.example`. *Concept:* Focused field resolution queue.
13. **Update Complaint Status (`/authority/resolutions`):** Transition to `in_progress`. *Concept:* Validated 6-state machine.
14. **Upload Evidence:** Attach repair note/photo. *Concept:* Pillow validation + private storage retrieval.
15. **Show Resolved Complaint:** Log back in as Officer, mark `resolved`, and show citizen timeline/notification. *Concept:* Separation of duties.
16. **Login as Admin / Show Analytics (`/authority/analytics`):** Show status/category/priority counts. *Concept:* Live SQL aggregates.
17. **Show Automated Tests:** Run `pytest -v` (`25/25`) and `npm test` (`4/4`) in terminal.

---

## Honest Explanations for Unprovisioned External Services
- **Gemini API Unavailable:** *"Live `GEMINI_API_KEY` is not set in local demo mode, so the app demonstrates its graceful `unavailable` fallback while `pytest` verifies mocked Gemini structured responses."*
- **No Live PostGIS / SQLite Demo Mode:** *"PostgreSQL/Docker is not installed on this host, so local demo runs on SQLite while Alembic offline SQL verifies the `0001`–`0003` PostgreSQL/PostGIS schema."*
- **Supabase / Cloud Deployment / Municipal Integration:** *"Supabase private REST and Vercel/Render configs are implemented and validated locally, with no live cloud deployment or official municipal integration claimed."*
