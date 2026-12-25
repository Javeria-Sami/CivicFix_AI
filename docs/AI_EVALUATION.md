# CivicFix AI — AI Evaluation Methodology & Results

**Date:** 2026-12-25  
**Framework:** `apps/api/app/ai/evaluation.py` + `apps/api/tests/fixtures/ai_evaluation_cases.json`

---

## 1. Honest Evaluation Status
- **Live Gemini Model Evaluation:** **NOT RUN** — No `GEMINI_API_KEY` is configured on this host (`AI_ENABLED=false`, no `.env` file). We do **not** claim live model accuracy from mock tests.
- **Mocked / Deterministic Pipeline Verification:** **RUN & PASSED** — Verified schema validation, evaluation metrics computation (`evaluate_classification`), deterministic priority boundaries, cosine similarity, and mocked end-to-end pipeline execution.

## 2. Reproducible Fixture Dataset (`ai_evaluation_cases.json`)
- **Size:** 10 labelled fictional Peshawar complaint cases (2 per category across all 5 approved categories).
- **Metrics Computed by `evaluate_classification()`:**
  - `valid_structured_rate`
  - `accuracy`
  - Per-category `precision`, `recall`, `f1`
  - Full 5x5 `confusion_matrix`
- **Fixture Sanity Test Result (Mocked Predictor):** `total_cases = 10`, `valid_structured_rate = 1.0`, `accuracy = 1.0` (confirms evaluation harness math only; live Gemini accuracy must be measured once `GEMINI_API_KEY` is supplied in Phase 6).
