# CivicFix AI — AI Component Defense Guide

**Code Reference:** `apps/api/app/ai/` (`client.py`, `classification.py`, `summarization.py`, `image_analysis.py`, `embeddings.py`, `duplicate_detection.py`, `priority.py`, `pipeline.py`)

---

## A–C. Classification, Summarization & Image Analysis
- **Classification (`classification.py`):** Classifies title + description + optional image evidence into 5 approved slugs (`road_damage`, `garbage_accumulation`, `water_leakage`, `drainage_sewerage`, `damaged_streetlights`). Any `confidence < 0.75` (`REVIEW_CONFIDENCE_THRESHOLD`) sets `needs_human_review = True`.
- **Summarization (`summarization.py`):** Generates a neutral 1–2 sentence summary for officers without overwriting the citizen's original complaint text.
- **Image Analysis (`image_analysis.py`):** Sends valid JPEG/PNG/WebP bytes (`<= 5 MB`) to `gemini-2.5-flash` to describe visible infrastructure damage only—no personal identity or unsupported legal/cause claims.

## D–G. Embeddings, Spatial Filtering & Hybrid Duplicate Detection
- **Embeddings (`embeddings.py`):** Uses `text-embedding-004` + `cosine_similarity()`.
- **Geographic Filter (`duplicate_detection.py`):** Filters complaints within `AI_DUPLICATE_SEARCH_RADIUS_METERS = 250` over a `30`-day lookback (excluding self and `rejected` status), using `ST_DWithin` on PostgreSQL/PostGIS and `haversine_meters` in SQLite tests.
- **Semantic Filter & Matching:** Compares embeddings (`>= 0.70` threshold) within same or related categories (`water_leakage` ↔ `drainage_sewerage`).
  - `strong`: `distance_m <= 75.0` AND `sim >= 0.82` AND `same_cat`.
  - `possible`: all other qualifying candidates.
  - `combined_score = round((0.65 * sim) + (0.35 * proximity_score), 4)`.
  - **Human Review:** Persisted with `review_status = "pending_review"`—complaints are **never** automatically merged.

## H–J. Deterministic Priority Scoring (`v1.0`), Human Review & Fallback
- **Priority (`priority.py`, `RULESET_VERSION = "v1.0"`):**
  1. Category base weight (`0–25`): `drainage_sewerage: 25`, `water_leakage: 22`, `road_damage: 20`, `damaged_streetlights: 16`, `garbage_accumulation: 15`.
  2. Safety keywords (`0–30`): `accident/exposed wire/electrocution/open manhole/collapse: 15`, `flooding: 12`, `school/hospital/main road: 10`, `blocked: 8`.
  3. Nearby duplicates (`0–20`): `min(20, count * 5)`.
  4. Visual evidence (`0–10`): `10` if photo attached else `0`.
  5. Unresolved age (`0–15`): `>= 72h: 15`, `>= 24h: 7`, `< 24h: 0`.
  - **Bands:** `low` (`0–29`), `medium` (`30–59`), `high` (`60–79`), `critical` (`80–100`).
- **Fallback:** When `AI_ENABLED=false`, `GEMINI_API_KEY` is missing, or Gemini times out/errors after bounded retries, the complaint is still saved (`ai_status="unavailable"` or `"failed"`) and deterministic priority still runs.
- **Verification Note:** Automated AI tests ran with **mocked** Gemini responses; live Gemini accuracy/latency is unverified (no API key provisioned).

## Key Viva Questions & Answers
1. **Why use AI?** To structure unstructured citizen text/photos into categories, neutral summaries, and duplicate candidates, reducing officer triage effort.
2. **Why use embeddings?** Citizens describe the same issue with different words ("waterlogged lane" vs "blocked drain"); embeddings match meaning, not just exact words.
3. **Why combine location and text similarity?** Location alone merges unrelated issues on the same street; text alone merges identical issues miles apart. Combining 250m proximity + semantic similarity avoids both errors.
4. **Why is AI not allowed to merge complaints automatically?** False positives could hide a distinct citizen's issue; human officers must confirm or dismiss via `PATCH /api/v1/duplicates/{match_id}`.
5. **What happens when Gemini is unavailable?** `GeminiClient` raises `AIUnavailableError`, `ai_status` becomes `"unavailable"`, the complaint persists normally, and deterministic `0–100` priority still runs.
6. **How is priority calculated?** Transparently via 5 deterministic factors summing to `0–100` (`Low`, `Medium`, `High`, `Critical`).
7. **What are the current AI limitations?** Live Gemini API evaluation has not been executed due to an unprovisioned `GEMINI_API_KEY`; all AI tests used mocked responses.
