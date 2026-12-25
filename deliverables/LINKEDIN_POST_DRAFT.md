# LinkedIn Post Draft — CivicFix AI

Excited to share my final-year AI software engineering project: **CivicFix AI — An Intelligent Multimodal Community Complaint Classification, Prioritization and Resolution Management System** (designed with Peshawar as the initial demonstration geography).

CivicFix AI helps citizens report local infrastructure issues—such as potholes, garbage accumulation, water leaks, drainage problems, and damaged streetlights—using plain-language forms, optional photographs, and interactive map pins.

**Key Technical Highlights:**
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, React Hook Form, Zod, and Leaflet.
- **Backend:** FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL/PostGIS, Argon2id + JWT authentication, and 4-role RBAC (`citizen`, `field_staff`, `complaint_officer`, `authority_admin`).
- **Responsible AI:** Server-side Google Gemini integration (`google-genai`) for structured classification, neutral summarization, visible image evidence extraction, and text embeddings, paired with 250m spatial + semantic duplicate candidate detection and a transparent deterministic 0–100 priority engine. AI outputs remain advisory—human officers retain final review and override authority.

**Current Status:** Core backend, 22-screen frontend, AI pipeline, and 22 automated `pytest` cases (SQLite + mocked Gemini) are implemented, with live PostgreSQL/PostGIS, live Gemini evaluation, Node.js build, and cloud deployment planned next.

#CivicTech #ArtificialIntelligence #FastAPI #React #TypeScript #PostGIS #GoogleGemini #SoftwareEngineering
