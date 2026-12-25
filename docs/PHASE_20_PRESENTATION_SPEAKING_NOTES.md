# CivicFix AI — Presentation Speaking Notes (10-Minute Defense)

**Presenter:** Javeria Sami (`230301409`) | **Supervisor:** Maimoona Khilji  
**Institution:** Institute of Management Sciences (IMSciences), Peshawar — Department of Computer Science (`Computer Science`)

---

## Slide 1 — Title Slide *(0:00–0:35)*
- **Shows:** Project title, IMSciences Peshawar, Department of Computer Science, Javeria Sami (`230301409`), Supervisor Maimoona Khilji, 28 December 2026.
- **Speaking Notes:** *"Assalam-o-Alaikum respected examiners. I am Javeria Sami, Registration Number 230301409, supervised by Maimoona Khilji. My final-year project is CivicFix AI—an intelligent multimodal community complaint classification, prioritization, and resolution management system, designed with Peshawar as its demonstration geography."*
- **Follow-up Q:** *Is this connected to Peshawar's municipal authority?* **A:** *"No, Peshawar is our demonstration geography; there is no live government integration."*
- **Transition:** *"Let's look at why this system is needed."*

## Slide 2 — Problem Statement *(0:35–1:15)*
- **Shows:** 4 structural challenges: fragmented intake, zero tracking, duplicate overload, opaque prioritization.
- **Speaking Notes:** *"When residents face potholes, garbage, or broken streetlights, complaints are often made through informal calls or disconnected messages. Citizens get no tracking number, multiple neighbors report the same problem creating duplicate work, and urgent hazards are not ranked transparently."*
- **Key Terms:** Fragmented intake, duplicate overload, opaque prioritization.
- **Follow-up Q:** *Are these measured statistics from Peshawar?* **A:** *"No, they are general civic-reporting challenges motivating the design."*
- **Transition:** *"Next, here are the concrete objectives we set to solve these gaps."*

## Slide 3 — Objectives and Scope *(1:15–1:55)*
- **Shows:** 5-step reporting, Gemini AI triage, 250m + semantic duplicates, deterministic `0–100` priority, scope note.
- **Speaking Notes:** *"Our goal was to make reporting simple enough for any citizen while giving staff structured AI assistance. Citizens submit text, an optional photo, and a map pin; AI classifies and summarizes; hybrid spatial-semantic logic flags duplicates; and deterministic rules score priority."*
- **Follow-up Q:** *Why keep AI advisory?* **A:** *"Because automated errors can affect public services, so officers always review AI suggestions."*
- **Transition:** *"Let's compare traditional handling with CivicFix AI."*

## Slide 4 — Existing vs. Proposed System *(1:55–2:30)*
- **Shows:** Manual triage vs. CivicFix AI's immediate persistence, tracking ID, advisory AI, and audit trail.
- **Speaking Notes:** *"Unlike manual logs, CivicFix AI persists every complaint immediately, issues a unique `CFX-YYYY-XXXXXX` tracking code, attaches explainable priority factors, and records an immutable status history."*
- **Follow-up Q:** *What if AI is down when a citizen submits?* **A:** *"The complaint still saves cleanly and receives its deterministic priority score."*
- **Transition:** *"Now let's look at the 3-tier system architecture."*

## Slide 5 — Main Features *(2:30–3:05)*
- **Shows:** 5-step wizard, tracking codes, private photos, community map, officer review, field evidence, notifications.
- **Speaking Notes:** *"Key features include a guided 5-step wizard, privacy-safe community map with rounded coordinates, private evidence storage, officer override controls, and per-user lifecycle notifications."*
- **Follow-up Q:** *Why round coordinates on the public map?* **A:** *"To protect citizen privacy while still showing neighborhood hotspots."*
- **Transition:** *"Who uses these features? Let's see our four user roles."*

## Slide 6 — User Roles & Lifecycle *(3:05–3:45)*
- **Shows:** Citizen, Field Staff, Complaint Officer, Authority Admin; 6-state lifecycle.
- **Speaking Notes:** *"We enforce four roles: Citizens report and track; Field Staff work on assigned tickets and upload repair photos; Complaint Officers triage, assign, and verify resolution; and Admins manage staff and categories. Notice Field Staff cannot self-resolve—an Officer verifies completion."*
- **Follow-up Q:** *Can a Citizen edit a complaint after review starts?* **A:** *"No, editing is restricted to the `submitted` state."*
- **Transition:** *"Let's examine how the software layers connect."*

## Slide 7 — System Architecture *(3:45–4:25)*
- **Shows:** React SPA → FastAPI `/api/v1` → PostgreSQL/PostGIS, Storage, server-side Gemini.
- **Speaking Notes:** *"The React and TypeScript frontend communicates over REST with FastAPI. FastAPI handles validation, JWT auth, database persistence, private storage, and server-side Google Gemini calls—meaning API keys never touch the browser."*
- **Follow-up Q:** *Why not call Gemini directly from React?* **A:** *"That would expose our secret API key in browser network traffic."*
- **Transition:** *"Underlying this API is our 11-entity database."*

## Slide 8 — Database Design (11 Entities) *(4:25–5:05)*
- **Shows:** 11 tables, UUID PKs, `Geography(Point, 4326)` + GIST index, Alembic `0001`–`0003`.
- **Speaking Notes:** *"Our schema has 11 normalized tables using UUID primary keys and UTC timestamps. Complaints store a PostGIS `Geography(Point, 4326)` column with a GiST spatial index, and Alembic migrations `0001` through `0003` track schema evolution cleanly."*
- **Follow-up Q:** *Why `Geography` instead of `Geometry`?* **A:** *"`Geography` calculates real-world distances in meters directly on Earth's curvature."*
- **Transition:** *"Now let's look inside the AI pipeline."*

## Slide 9 — AI Architecture *(5:05–5:40)*
- **Shows:** Non-blocking status (`pending` → `completed`/`unavailable`/`failed`), Pydantic validation, prompt guardrails.
- **Speaking Notes:** *"All Gemini responses are validated strictly against Pydantic JSON schemas with bounded retries and timeouts. Citizen text is wrapped with a system guardrail so prompt injection cannot alter system behavior."*
- **Follow-up Q:** *What happens if Gemini returns malformed JSON?* **A:** *"Pydantic catches the `ValidationError`, marks AI as `failed`, and preserves the complaint."*
- **Transition:** *"Next, how classification and image analysis work."*

## Slide 10 — Classification & Multimodal Understanding *(5:40–6:20)*
- **Shows:** 5 categories, neutral summarization, visible-evidence-only image analysis, `0.75` review threshold.
- **Speaking Notes:** *"Gemini classifies into five extensible municipal categories and writes a neutral 1–2 sentence summary without altering the citizen's original text. If confidence is below `0.75`, `needs_human_review` is automatically flagged. Image analysis extracts only visible infrastructure evidence."*
- **Follow-up Q:** *Can the system add a 6th category later?* **A:** *"Yes, categories live in the `complaint_categories` table and can be managed by Admins."*
- **Transition:** *"How do we catch duplicate reports?"*

## Slide 11 — Duplicate Detection & Priority Scoring *(6:20–7:15)*
- **Shows:** 250m `ST_DWithin` + `text-embedding-004` cosine similarity (`>= 0.70`), `strong` vs `possible`, `0–100` priority (`v1.0`).
- **Speaking Notes:** *"Duplicate detection combines geography and meaning: first we filter complaints within 250 meters over 30 days, then we compute cosine similarity on embeddings (`>= 0.70`). Matches within 75 meters and `>= 0.82` similarity in the same category are marked `strong`, but never auto-merged. Separately, deterministic priority (`0–100`) scores category weight, safety keywords, nearby duplicates, photo attachment, and age."*
- **Follow-up Q:** *Does priority depend on Gemini?* **A:** *"No—it is 100% deterministic in Python so it works even offline."*
- **Transition:** *"Let's look at the user interface and browser verification."*

## Slide 12 — UI/UX & Live Browser Highlights *(7:15–7:55)*
- **Shows:** Official palette, 22 screens, 16 Chrome screenshots, 4 responsive viewports.
- **Speaking Notes:** *"We built 22 screens using a clean white, deep navy, and emerald green palette, never relying on color alone for status. All workflows were verified in real Google Chrome across desktop, laptop, tablet, and mobile viewports with zero console errors."*
- **Follow-up Q:** *How did you ensure mobile usability?* **A:** *"We tested `390x844` in Playwright and verified `overflow: false` with 44px+ touch targets."*
- **Transition:** *"Here is our complete automated testing summary."*

## Slide 13 — Testing & Results *(7:55–8:40)*
- **Shows:** `25/25` pytest, `4/4` frontend unit tests, `tsc` + `vite build`, `0` npm vulns, Chrome Playwright, offline Alembic.
- **Speaking Notes:** *"On the backend, all 25 pytest integration and unit tests pass against SQLite with mocked Gemini and mocked Supabase. On the frontend, all 4 schema tests, TypeScript check, Vite build, and `npm audit` pass with zero vulnerabilities, alongside offline Alembic upgrade and downgrade SQL."*
- **Follow-up Q:** *Did you run live PostGIS or live Gemini tests?* **A:** *"No—those are honestly documented as unverified because PostgreSQL and a Gemini API key are not provisioned on this host."*
- **Transition:** *"That leads directly into our honest limitations."*

## Slide 14 — Challenges and Limitations *(8:40–9:20)*
- **Shows:** Live PostgreSQL/PostGIS, live Gemini key, live Supabase, Vercel/Render deploy, logo/declaration pending.
- **Speaking Notes:** *"We distinguish clearly between locally verified features and unprovisioned external infrastructure: live PostGIS `ST_DWithin`, live Gemini evaluation, live Supabase buckets, and Vercel/Render public deployment remain pending credentials, and the official IMSciences declaration page will be inserted before final binding."*
- **Transition:** *"To conclude—"*

## Slide 15 — Conclusion *(9:20–10:00)*
- **Shows:** Summary of modular, security-audited, human-in-the-loop CivicFix AI platform.
- **Speaking Notes:** *"CivicFix AI delivers a complete, security-audited, human-centered platform for community complaint management—pairing multimodal AI assistance with deterministic prioritization and strict role separation. Thank you, and I welcome your questions and live demonstration."*
