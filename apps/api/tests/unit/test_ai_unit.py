from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import MagicMock
import pytest

from app.ai.classification import classify_complaint
from app.ai.duplicate_detection import haversine_meters
from app.ai.embeddings import cosine_similarity, generate_complaint_embedding
from app.ai.evaluation import EvaluationCase, evaluate_classification
from app.ai.exceptions import AIResponseValidationError, AIUnavailableError
from app.ai.image_analysis import analyze_complaint_image
from app.ai.priority import RULESET_VERSION, compute_priority_score
from app.ai.schemas import ClassificationOutput, ImageAnalysisOutput, SummarizationOutput
from app.ai.summarization import summarize_complaint
from app.settings import settings
from tests.conftest import make_png_bytes


def test_ai_disabled_and_missing_key_raises_unavailable(monkeypatch):
    monkeypatch.setattr(settings, "ai_enabled", False)
    monkeypatch.setattr(settings, "gemini_api_key", "")
    with pytest.raises(AIUnavailableError):
        classify_complaint("Pothole", "Deep pothole on main road.")

    monkeypatch.setattr(settings, "ai_enabled", True)
    monkeypatch.setattr(settings, "gemini_api_key", "replace_me")
    with pytest.raises(AIUnavailableError):
        classify_complaint("Pothole", "Deep pothole on main road.")


def test_classification_and_ambiguous_review_flag():
    mock_client = MagicMock()
    mock_client.generate_structured.return_value = ClassificationOutput(
        predicted_category="road_damage",
        confidence=0.62,
        reasoning_summary="Short ambiguous mention of street issue.",
        needs_human_review=False,
    )
    out = classify_complaint(None, "Something broken on street", client=mock_client)
    assert out.predicted_category == "road_damage"
    assert out.needs_human_review is True  # Forced true below 0.75 confidence


def test_summarization_and_image_validation():
    mock_client = MagicMock()
    mock_client.generate_structured.return_value = SummarizationOutput(
        summary="Citizen reports a pothole near University Road.",
    )
    s_out = summarize_complaint("Pothole", "Deep pothole near University Road.", client=mock_client)
    assert "University Road" in s_out.summary

    # Image validation rejects unsupported mime & oversized bytes
    with pytest.raises(AIResponseValidationError):
        analyze_complaint_image(b"abc", "application/pdf", "desc", client=mock_client)

    mock_client.generate_structured.return_value = ImageAnalysisOutput(
        image_description="Visible crack and depression on asphalt surface.",
        visible_issue_indicators=["damaged asphalt"],
        suggested_category="road_damage",
        confidence=0.85,
        limitations="Cannot determine subsurface cause from photo.",
        needs_human_review=False,
    )
    img_out = analyze_complaint_image(make_png_bytes(), "image/png", "Road crack", client=mock_client)
    assert img_out.suggested_category == "road_damage"


def test_embeddings_and_cosine_similarity():
    mock_client = MagicMock()
    mock_client.embed_text.return_value = [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
    vec = generate_complaint_embedding("Road damage", client=mock_client)
    assert len(vec) == 8
    assert cosine_similarity(vec, vec) == pytest.approx(1.0)
    assert cosine_similarity([1.0, 0.0], [0.0, 1.0]) == pytest.approx(0.0)
    assert cosine_similarity([1.0, 0.0], [1.0]) == 0.0  # Dimension mismatch

    mock_client.embed_text.return_value = [float("nan")] * 8
    with pytest.raises(AIResponseValidationError):
        generate_complaint_embedding("bad", client=mock_client)


def test_haversine_and_deterministic_priority_boundaries():
    dist = haversine_meters(34.0151, 71.5249, 34.0155, 71.5251)
    assert 40.0 < dist < 60.0

    now = datetime.now(timezone.utc)
    # Low priority (<30)
    low_res = compute_priority_score("garbage_accumulation", "Bin needs pickup", has_image=False, created_at=now, now=now)
    assert low_res.priority_level == "low"
    assert low_res.ruleset_version == RULESET_VERSION

    # Medium priority (30-59)
    med_res = compute_priority_score("road_damage", "Pothole on side lane", has_image=True, created_at=now, now=now)
    assert med_res.priority_level == "medium"

    # Critical priority (>=80)
    crit_res = compute_priority_score(
        "drainage_sewerage",
        "Open manhole causing flooding near school and hospital causing accident",
        has_image=True,
        nearby_duplicate_count=4,
        created_at=now - timedelta(hours=80),
        now=now,
    )
    assert crit_res.priority_score >= 80
    assert crit_res.priority_level == "critical"


def test_evaluation_framework_on_fixtures():
    fixture_path = Path(__file__).resolve().parents[1] / "fixtures" / "ai_evaluation_cases.json"
    raw = json.loads(fixture_path.read_text(encoding="utf-8"))
    cases = [EvaluationCase(**item) for item in raw]
    cats = [
        "road_damage",
        "garbage_accumulation",
        "water_leakage",
        "drainage_sewerage",
        "damaged_streetlights",
    ]
    # Deterministic fixture-only sanity check (NOT live Gemini evaluation)
    metrics = evaluate_classification(cases, lambda c: (c.expected_category, True), cats)
    assert metrics["total_cases"] == 10
    assert metrics["accuracy"] == 1.0
    assert metrics["valid_structured_rate"] == 1.0
