# CivicFix AI — AI System Specification

**Version:** 1.0  
**Date:** 2026-12-25  
**Primary AI Provider:** Google Gemini API (server-side `google-genai` SDK)

---

## 1. Guiding Principles

1. **Advisory, Never Autonomous:** AI outputs are structured recommendations for human review. AI never silently rejects, merges, or dispatches crews.
2. **Schema-Validated Outputs:** All Gemini responses are validated against strict Pydantic schemas before persistence.
3. **Graceful Degradation:** Complaint creation never fails if Gemini is slow, rate-limited, or offline.
4. **Separation of Probabilistic & Deterministic Logic:** Gemini handles language/vision understanding and embeddings; deterministic math handles geographic distance, duplicate thresholds, and priority scoring.

---

## 2. AI Capabilities

### 2.1 Multimodal Classification & Summarization
- **Inputs:** Citizen `description` (required), optional user-selected `category`, and optional `image` bytes.
- **Outputs (`AIClassificationOutput`):**
  - `suggested_category_slug`: One of the active categories (`road_damage`, `garbage_accumulation`, `water_leakage`, `drainage_sewerage`, `damaged_streetlights`).
  - `subcategory`: Concise specific label (e.g., `"Pothole"`, `"Overflowing bin"`).
  - `summary`: Neutral 1–2 sentence summary preserving only stated facts.
  - `confidence`: Model-reported confidence (`0.0–1.0`), surfaced with an explicit caveat that it is not a calibrated probability.
  - `needs_human_review`: Boolean (`true` when confidence < 0.75, text is vague, or image conflicts with text).

### 2.2 Image Understanding
- **Purpose:** Extract visible infrastructure/sanitation evidence from uploaded photos.
- **Outputs (`AIImageAnalysisOutput`):** `visible_evidence` (what is objectively visible), `suggested_category_slug`, `image_matches_description` (`yes` | `unclear` | `no`), and `needs_human_review`.
- **Guardrail:** Prompt explicitly prohibits claiming hidden causes (e.g., underground pipe burst) or diagnosing structural safety from a photo alone.

### 2.3 Hybrid Duplicate Detection
Combines spatial, temporal, categorical, and semantic signals:
1. **PostGIS Spatial Filter:** Query recent complaints (e.g., within last 30 days) inside a **250-meter** radius (`ST_DWithin`).
2. **Category Compatibility:** Same category or closely related pair (e.g., `water_leakage` & `drainage_sewerage`).
3. **Semantic Similarity:** Cosine similarity between Gemini text embeddings of `description`.
4. **Classification of Candidates:**
   - **Strong Duplicate Candidate:** Distance <= 75m AND cosine similarity >= 0.82 AND same category.
   - **Possible Duplicate:** Distance <= 250m AND cosine similarity >= 0.70.
   - **Unrelated:** Below thresholds; not flagged.
5. **Human Review:** Flagged pairs appear in the Authority Portal with distance (m), similarity score, and side-by-side descriptions for Officer confirmation or dismissal.

### 2.4 Explainable Priority Recommendation Engine
Transparent deterministic scoring (`0–100` scale):
- **Category Base Weight (0–25 pts):** e.g., `drainage_sewerage` / `water_leakage` / `road_damage` weighted higher for public hazard potential.
- **Safety & Obstruction Keywords (0–30 pts):** Deterministic keyword/phrase checks (e.g., *"main road"*, *"school"*, *"hospital"*, *"exposed wire"*, *"flooding"*, *"accident"*).
- **Corroboration / Nearby Duplicates (0–20 pts):** +5 pts per nearby similar report (capped at 20).
- **Visual Evidence Attached (0–10 pts):** +10 pts if a relevant photo is attached.
- **Time-Unresolved Boost (0–15 pts):** Escalates slightly if pending > 72 hours.

**Mapping to Priority Levels:**
- `0–29`: `low`
- `30–59`: `medium` (Amber `#F0B429`)
- `60–79`: `high` (Red `#D94B4B`)
- `80–100`: `critical` (Red `#D94B4B` + urgent label)

Officers and Admins receive the exact factor breakdown and can override priority at any time.

---

## 3. AI Limitations & Mitigations

| Limitation | Risk | Mitigation |
|---|---|---|
| Misclassification | Ambiguous or Roman-Urdu/local phrasing misclassified | User can select category; Officers can override |
| Image Ambiguity | Dark, blurry, or cropped photos | `needs_human_review = true`; never treated as technical inspection |
| Hallucination | Invented street names or severity | Strict system prompt + Pydantic schema + plain-language review |
| Duplicate False Positives/Negatives | Nearby distinct issues flagged, or distant phrasing missed | Shown as candidates only; never auto-merged |
| Provider Outage / Rate Limits | Gemini 429/5xx or timeout | Timeouts, exponential backoff, fallback `ai_status = unavailable` |
