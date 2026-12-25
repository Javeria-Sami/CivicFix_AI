from __future__ import annotations

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.ai.client import gemini_client
from app.ai.exceptions import AIProviderTimeoutError
from app.ai.schemas import ClassificationOutput, ImageAnalysisOutput, SummarizationOutput
from app.core.permissions import RoleSlug
from app.settings import settings
from tests.conftest import create_test_user, make_png_bytes


def _mock_gemini_success(monkeypatch):
    monkeypatch.setattr(settings, "ai_enabled", True)
    monkeypatch.setattr(settings, "gemini_api_key", "test-fake-key-for-mocked-unit-tests")

    def fake_generate(system_instruction, prompt, schema, image_bytes=None, image_mime=None):
        if schema is ImageAnalysisOutput:
            return ImageAnalysisOutput(
                image_description="Visible pothole on asphalt road.",
                visible_issue_indicators=["pothole"],
                suggested_category="road_damage",
                confidence=0.88,
                limitations="Photo shows surface only.",
                needs_human_review=False,
            )
        if schema is ClassificationOutput:
            return ClassificationOutput(
                predicted_category="road_damage",
                confidence=0.90,
                reasoning_summary="Matches road damage.",
                needs_human_review=False,
            )
        if schema is SummarizationOutput:
            return SummarizationOutput(summary="Large pothole reported near University Road.")
        raise AssertionError(f"Unexpected schema {schema}")

    monkeypatch.setattr(gemini_client, "generate_structured", fake_generate)
    monkeypatch.setattr(gemini_client, "embed_text", lambda text: [0.9, 0.1, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])


def test_full_mocked_ai_pipeline_duplicates_and_rbac(client: TestClient, db_session: Session, monkeypatch):
    _mock_gemini_success(monkeypatch)

    _, cit_tok = create_test_user(db_session, "cit_ai@example.com", RoleSlug.CITIZEN)
    _, staff_tok = create_test_user(db_session, "staff_ai@example.com", RoleSlug.FIELD_STAFF)
    _, officer_tok = create_test_user(db_session, "off_ai@example.com", RoleSlug.COMPLAINT_OFFICER)

    cats = client.get("/api/v1/categories").json()
    road_cat_id = next(c["id"] for c in cats if c["slug"] == "road_damage")

    # Submit first complaint
    c1 = client.post(
        "/api/v1/complaints",
        json={
            "category_id": road_cat_id,
            "description": "Large pothole on University Road near BRT stop.",
            "latitude": 34.0083,
            "longitude": 71.5150,
        },
        headers={"Authorization": f"Bearer {cit_tok}"},
    ).json()
    assert c1["ai_status"] == "completed"

    # Upload image and reanalyze as officer
    client.post(
        f"/api/v1/complaints/{c1['id']}/images",
        files={"file": ("pothole.png", make_png_bytes(), "image/png")},
        headers={"Authorization": f"Bearer {cit_tok}"},
    )
    reanalyze = client.post(
        f"/api/v1/complaints/{c1['id']}/ai/reanalyze",
        headers={"Authorization": f"Bearer {officer_tok}"},
    )
    assert reanalyze.status_code == 200
    assert reanalyze.json()["version"] == 2
    assert reanalyze.json()["image_evidence"] == "Visible pothole on asphalt road."

    # Submit second nearby complaint -> should detect duplicate candidate
    c2 = client.post(
        "/api/v1/complaints",
        json={
            "category_id": road_cat_id,
            "description": "Deep pothole near University Road BRT station.",
            "latitude": 34.0084,
            "longitude": 71.5151,
        },
        headers={"Authorization": f"Bearer {cit_tok}"},
    ).json()

    dups = client.get(
        f"/api/v1/complaints/{c2['id']}/duplicates",
        headers={"Authorization": f"Bearer {officer_tok}"},
    )
    assert dups.status_code == 200
    dup_list = dups.json()
    assert len(dup_list) == 1
    assert dup_list[0]["candidate_complaint_id"] == c1["id"]
    assert dup_list[0]["match_level"] == "strong"
    assert dup_list[0]["review_status"] == "pending_review"

    # Officer confirms duplicate candidate
    reviewed = client.patch(
        f"/api/v1/duplicates/{dup_list[0]['id']}",
        json={"review_status": "confirmed"},
        headers={"Authorization": f"Bearer {officer_tok}"},
    )
    assert reviewed.status_code == 200
    assert reviewed.json()["review_status"] == "confirmed"

    # RBAC checks: citizen gets sanitized view; field_staff gets 403; citizen cannot reanalyze
    cit_ai = client.get(f"/api/v1/complaints/{c1['id']}/ai", headers={"Authorization": f"Bearer {cit_tok}"})
    assert cit_ai.status_code == 200
    assert "plain_language_note" in cit_ai.json()
    assert "embedding_vector" not in cit_ai.json()

    assert client.get(f"/api/v1/complaints/{c1['id']}/ai", headers={"Authorization": f"Bearer {staff_tok}"}).status_code == 403
    assert client.post(f"/api/v1/complaints/{c1['id']}/ai/reanalyze", headers={"Authorization": f"Bearer {cit_tok}"}).status_code == 403


def test_ai_timeout_preserves_complaint_and_override_is_respected(client: TestClient, db_session: Session, monkeypatch):
    monkeypatch.setattr(settings, "ai_enabled", True)
    monkeypatch.setattr(settings, "gemini_api_key", "test-fake-key")
    monkeypatch.setattr(
        gemini_client,
        "generate_structured",
        lambda *args, **kwargs: (_ for _ in ()).throw(AIProviderTimeoutError("Timed out")),
    )

    _, cit_tok = create_test_user(db_session, "cit_fail@example.com", RoleSlug.CITIZEN)
    _, officer_tok = create_test_user(db_session, "off_fail@example.com", RoleSlug.COMPLAINT_OFFICER)
    cats = client.get("/api/v1/categories").json()
    road_cat_id = cats[0]["id"]

    # Complaint must still be saved even when Gemini times out
    res = client.post(
        "/api/v1/complaints",
        json={
            "category_id": road_cat_id,
            "description": "Broken water main flooding the main road.",
            "latitude": 34.0151,
            "longitude": 71.5249,
        },
        headers={"Authorization": f"Bearer {cit_tok}"},
    )
    assert res.status_code == 201
    comp = res.json()
    assert comp["ai_status"] == "failed"

    # Officer overrides priority to critical
    ov = client.patch(
        f"/api/v1/complaints/{comp['id']}/override",
        json={"priority": "critical", "note": "Verified urgent."},
        headers={"Authorization": f"Bearer {officer_tok}"},
    )
    assert ov.status_code == 200
    assert ov.json()["priority"] == "critical"

    # Reanalysis must preserve officer's overridden priority
    _mock_gemini_success(monkeypatch)
    reanalyze = client.post(
        f"/api/v1/complaints/{comp['id']}/ai/reanalyze",
        headers={"Authorization": f"Bearer {officer_tok}"},
    )
    assert reanalyze.status_code == 200
    after = client.get(f"/api/v1/complaints/{comp['id']}", headers={"Authorization": f"Bearer {officer_tok}"}).json()
    assert after["priority"] == "critical"
