# CivicFix AI — Student Project Learning Guide

**Student:** Javeria Sami (`230301409`) | **Supervisor:** Maimoona Khilji  
**Institution:** Institute of Management Sciences (IMSciences), Peshawar — Department of Computer Science (`Computer Science`)

This guide explains every part of **CivicFix AI** in simple, practical language so you can understand and confidently defend it.

---

## A. Project Introduction
- **What it means:** CivicFix AI is a web-based community complaint management platform where citizens report local civic issues (like potholes or broken streetlights) and municipal staff review, prioritize, assign, and resolve them.
- **Why it is used:** To replace informal phone calls or paper logs with an organized, trackable, AI-assisted digital workflow.
- **How CivicFix AI uses it:** Provides a simple 5-step citizen portal and a structured authority dashboard, using Peshawar as its demonstration geography.
- **Real-world example:** A resident on University Road reports a pothole with a photo and map pin and gets tracking code `CFX-2026-A1B2C3`.
- **Say to the examiner:** *"CivicFix AI is an AI-assisted civic complaint platform built for ordinary citizens and municipal staff, using Peshawar as its demonstration geography."*

## B. Real-World Problem
- **What it means:** Everyday infrastructure problems (garbage, water leaks, potholes, blocked drains, dark streetlights) often go unreported or get lost across disconnected channels.
- **Why it matters:** Without tracking or prioritization, urgent safety hazards (like open manholes) wait behind minor issues.
- **How CivicFix AI uses it:** Gives every complaint a unique tracking code, category, location pin, and priority score.
- **Real-world example:** Two residents report the same flooded drain near a school—without duplicate detection, two crews might be dispatched separately.
- **Say to the examiner:** *"Traditional complaint channels lack tracking visibility, duplicate correlation, and transparent urgency ranking."*

## C. Why This Project Was Selected
- **What it means:** Combines practical web engineering, geospatial databases, and multimodal Generative AI to solve a relatable civic problem.
- **Why it is used:** Demonstrates end-to-end software engineering (React, FastAPI, PostgreSQL/PostGIS, Gemini AI, security, and testing).
- **Real-world example:** Peshawar residents already recognize the 5 chosen problem categories in daily life.
- **Say to the examiner:** *"I selected CivicFix AI because it applies multimodal AI, spatial databases, and human-centered UI design to a real civic coordination problem."*

## D. Existing Problems in Traditional Complaint Systems
- **What it means:** Manual systems rely on phone calls, paper registers, or social media messages.
- **Why they fail:** No unique tracking ID, no automated duplicate detection, no photo/GPS verification, and no audit trail.
- **Say to the examiner:** *"Manual systems have four main gaps: fragmented intake, zero tracking transparency, duplicate overload, and opaque prioritization."*

## E. Proposed Solution
- **What it means:** A single web platform with two tailored experiences: a simple Citizen Portal (11 screens) and an operational Authority Portal (11 screens).
- **Why it is used:** Citizens get effortless reporting and tracking; officers get AI-organized queues and deterministic priority scores.
- **Say to the examiner:** *"Our proposed solution pairs an accessible citizen portal with a human-in-the-loop AI triage dashboard."*

## F. Main Project Objectives
- Guided multimodal reporting (text + optional photo + map pin).
- Automatic AI classification, summarization, and image evidence extraction.
- Hybrid 250m spatial + semantic duplicate candidate detection.
- Deterministic `0–100` priority scoring (`v1.0`).
- Role-based workflow (`Citizen`, `Field Staff`, `Complaint Officer`, `Authority Admin`) with notifications and analytics.

## G. Scope and Limitations
- **In Scope:** Citizen reporting, AI triage, duplicate flagging, officer assignment, field evidence, notifications, analytics.
- **Out of Scope / Limitations:** Peshawar is a demonstration geography only—**no live municipal integration** exists. Live PostgreSQL/PostGIS, live Gemini API, live Supabase Storage, and public cloud deployment are unprovisioned on this host (verified locally via SQLite, mocked Gemini, mocked Supabase, and Chrome Playwright).
- **Say to the examiner:** *"CivicFix AI is a fully verified local demonstration system; live municipal integration, live PostGIS, and live Gemini keys are outside the local host setup."*

## H. System Users and Their Roles
1. **Citizen:** Registers, submits complaints, uploads photos, tracks status, views notifications.
2. **Field Staff:** Views assigned complaints, updates status to `in_progress`, uploads repair evidence (cannot mark `resolved`).
3. **Complaint Officer:** Reviews AI/duplicates, overrides category/priority, assigns Field Staff, verifies `resolved` or `rejected`.
4. **Authority Administrator:** Full officer rights plus creates staff accounts and manages complaint categories.
- **Say to the examiner:** *"We enforce strict separation of duties across four roles so no single user can bypass review."*

## I. Complete Complaint Workflow
1. Citizen submits complaint → status `submitted`, tracking code `CFX-YYYY-XXXXXX`, notification staged.
2. AI pipeline runs (or falls back to `unavailable` if `AI_ENABLED=false`) + deterministic priority calculates `0–100`.
3. Officer reviews (`under_review`), confirms/dismisses duplicates, assigns Field Staff (`assigned`).
4. Field Staff works on site (`in_progress`) and uploads evidence.
5. Officer verifies and closes (`resolved`) or rejects with a reason (`rejected`).

## J. System Architecture
- **What it means:** A 3-tier architecture separating Presentation (`apps/web`), Application/AI Logic (`apps/api`), and Data/Storage (`PostgreSQL/PostGIS`, `Local/Supabase Storage`, `Google Gemini`).
- **Why it is used:** Keeps API keys, passwords, and business rules safe on the server.
- **Say to the examiner:** *"CivicFix AI follows a clean 3-tier client-server architecture where the browser never talks directly to the database or Gemini."*

## K. Frontend Explanation
- **What it means:** React 18 + TypeScript + Vite + Tailwind CSS SPA in `apps/web/`.
- **Why it is used:** Fast, responsive (`1440px` desktop to `390px` mobile), accessible, and type-safe.
- **How CivicFix AI uses it:** 22 screens using React Router `7.18.8`, React Hook Form + Zod `4.6.7`, TanStack Query, and Leaflet maps.
- **Say to the examiner:** *"The frontend is a responsive React and TypeScript SPA with 22 screens and zero npm audit vulnerabilities."*

## L. Backend Explanation
- **What it means:** Python `3.13` + FastAPI REST API under `/api/v1` in `apps/api/`.
- **Why it is used:** High speed, automatic Pydantic validation, and clean layered separation (`endpoints` → `services` → `db/models`).
- **Say to the examiner:** *"The FastAPI backend separates HTTP routes, business services, AI modules, and SQLAlchemy models."*

## M. Database Explanation
- **What it means:** 11 normalized tables managed by SQLAlchemy 2.x and Alembic migrations (`0001`, `0002`, `0003`).
- **Why it is used:** Preserves relationships, UUID primary keys, UTC timestamps, immutable status history, and PostGIS `Geography(Point, 4326)` coordinates.
- **Say to the examiner:** *"The database has 11 normalized tables with UUID primary keys, PostGIS spatial points, and an immutable status audit trail."*

## N. AI Explanation
- **What it means:** Server-side Google Gemini (`gemini-2.5-flash`, `text-embedding-004`) via `google-genai` SDK.
- **Why it is used:** Classifies complaints into 5 categories, writes neutral summaries, extracts visible photo evidence, and creates semantic embeddings.
- **Fallback:** When `AI_ENABLED=false` or the API fails, complaints still save cleanly with `ai_status="unavailable"`/`"failed"`.
- **Say to the examiner:** *"AI is strictly advisory and non-blocking; if Gemini is unavailable, complaints are still saved and scored deterministically."*

## O. Duplicate Detection Explanation
- **What it means:** Hybrid 2-stage matching: Stage 1 filters complaints within `250m` (`ST_DWithin` on PostGIS / Haversine in SQLite tests) over 30 days; Stage 2 checks embedding cosine similarity (`>= 0.70`) and category compatibility.
- **Why it is used:** Prevents false matches across distant neighborhoods while catching reworded reports of the same issue.
- **Say to the examiner:** *"We combine a 250-metre geographic filter with semantic embedding similarity, and flag candidates for human review without auto-merging."*

## P. Priority Calculation Explanation
- **What it means:** Deterministic `0–100` rule engine (`v1.0` in `app/ai/priority.py`): Category weight (`0–25`) + Safety keywords (`0–30`) + Nearby duplicates (`0–20`) + Photo attached (`0–10`) + Unresolved age (`0–15`).
- **Why it is used:** Every priority badge (`Low 0–29`, `Medium 30–59`, `High 60–79`, `Critical 80–100`) has an exact, auditable explanation.
- **Say to the examiner:** *"Priority is 100% deterministic and explainable, so urgent safety keywords like 'open manhole' always surface transparently."*

## Q. Authentication and Authorization
- **What it means:** Argon2id password hashing + HS256 JWT tokens + Role-Based Access Control (RBAC) + object-level ownership checks.
- **Say to the examiner:** *"Authentication uses Argon2id and signed JWTs, and every endpoint enforces both role permissions and resource ownership."*

## R. Security
- **What it means:** Server-only `GEMINI_API_KEY`, Pillow magic-byte image validation (`<= 5 MB`), prompt-injection `SYSTEM_GUARDRAIL`, production Swagger `/docs` disablement, and `0` npm advisories.
- **Say to the examiner:** *"Citizen inputs are treated as untrusted data, images are validated with Pillow, and secrets never enter the frontend."*

## S. Notifications
- **What it means:** Lifecycle events (`submitted`, `assigned`, `status_changed`, `resolved`, `rejected`) stage rows in `notifications` inside the same DB transaction, served via 4 authenticated `/api/v1/notifications*` endpoints.
- **Say to the examiner:** *"Notifications are created atomically with complaint updates and strictly isolated per user (`403` on cross-user access)."*

## T. Testing
- **Backend:** `25/25` `pytest` cases passed (SQLite + mocked Gemini + mocked Supabase), `pip check` clean, offline Alembic upgrade/downgrade SQL verified.
- **Frontend:** `4/4` unit tests (`forms.test.ts`), `tsc --noEmit`, `vite build`, `npm audit` (`0` vulnerabilities), and Chrome Playwright walkthrough across 4 viewports (`0` console errors, `0` HTTP 500s).

## U. Results
- Complete 22-screen web app + FastAPI backend + Notifications + deterministic priority + modular AI layer verified locally and packaged cleanly in `CivicFix_AI_FINAL_UNIVERSITY_SUBMISSION.zip`.

## V. Future Improvements
- Provision live PostgreSQL/PostGIS, live Gemini API key, Supabase Storage, and Vercel/Render hosting; add Urdu/Pashto support, email/SMS alerts, and official municipal integration.
