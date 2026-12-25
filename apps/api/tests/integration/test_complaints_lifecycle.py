from __future__ import annotations

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.permissions import RoleSlug
from tests.conftest import create_test_user, make_png_bytes


def _get_first_category_id(client: TestClient) -> str:
    cats = client.get("/api/v1/categories").json()
    assert len(cats) == 5
    return cats[0]["id"]


def test_full_complaint_lifecycle_and_rbac(client: TestClient, db_session: Session):
    cit1, cit1_tok = create_test_user(db_session, "cit1@example.com", RoleSlug.CITIZEN, "Citizen One")
    _, cit2_tok = create_test_user(db_session, "cit2@example.com", RoleSlug.CITIZEN, "Citizen Two")
    staff, staff_tok = create_test_user(db_session, "staff1@example.com", RoleSlug.FIELD_STAFF, "Field Worker")
    _, officer_tok = create_test_user(db_session, "officer1@example.com", RoleSlug.COMPLAINT_OFFICER, "Officer One")

    cat_id = _get_first_category_id(client)

    # 1. Citizen creates complaint
    create_res = client.post(
        "/api/v1/complaints",
        json={
            "category_id": cat_id,
            "description": "Large pothole near University Road main bus stop.",
            "latitude": 34.0083,
            "longitude": 71.5150,
            "address_text": "University Road, Peshawar",
        },
        headers={"Authorization": f"Bearer {cit1_tok}"},
    )
    assert create_res.status_code == 201
    comp = create_res.json()
    comp_id = comp["id"]
    tracking_code = comp["tracking_code"]
    assert comp["status"] == "submitted"
    assert tracking_code.startswith("CFX-")

    # 2. Cross-user isolation: Citizen 2 cannot read Citizen 1's complaint
    assert client.get(f"/api/v1/complaints/{comp_id}", headers={"Authorization": f"Bearer {cit2_tok}"}).status_code == 403

    # 3. Citizen 1 uploads a valid PNG image & fake file is rejected
    bad_upload = client.post(
        f"/api/v1/complaints/{comp_id}/images",
        files={"file": ("evil.jpg", b"not-an-image", "image/jpeg")},
        headers={"Authorization": f"Bearer {cit1_tok}"},
    )
    assert bad_upload.status_code == 415

    good_upload = client.post(
        f"/api/v1/complaints/{comp_id}/images",
        files={"file": ("road.png", make_png_bytes(), "image/png")},
        headers={"Authorization": f"Bearer {cit1_tok}"},
    )
    assert good_upload.status_code == 201
    img_id = good_upload.json()["id"]

    # Citizen 2 cannot download Citizen 1's private image
    assert client.get(f"/api/v1/complaints/{comp_id}/images/{img_id}", headers={"Authorization": f"Bearer {cit2_tok}"}).status_code == 403
    assert client.get(f"/api/v1/complaints/{comp_id}/images/{img_id}", headers={"Authorization": f"Bearer {cit1_tok}"}).status_code == 200

    # 4. Citizen 1 can edit while submitted
    edit_res = client.patch(
        f"/api/v1/complaints/{comp_id}",
        json={"title": "Deep pothole near BRT stop"},
        headers={"Authorization": f"Bearer {cit1_tok}"},
    )
    assert edit_res.status_code == 200
    assert edit_res.json()["title"] == "Deep pothole near BRT stop"

    # 5. Officer cannot assign to a citizen (invalid role)
    bad_assign = client.post(
        f"/api/v1/complaints/{comp_id}/assign",
        json={"assigned_to": str(cit1.id)},
        headers={"Authorization": f"Bearer {officer_tok}"},
    )
    assert bad_assign.status_code == 400

    # 6. Officer assigns to Field Staff -> transitions submitted -> assigned
    assign_res = client.post(
        f"/api/v1/complaints/{comp_id}/assign",
        json={"assigned_to": str(staff.id), "team_name": "Road Maintenance Team A"},
        headers={"Authorization": f"Bearer {officer_tok}"},
    )
    assert assign_res.status_code == 201

    # Citizen edit is now locked (409)
    assert client.patch(
        f"/api/v1/complaints/{comp_id}",
        json={"title": "Too late"},
        headers={"Authorization": f"Bearer {cit1_tok}"},
    ).status_code == 409

    # 7. Field Staff cannot move assigned -> under_review, can move assigned -> in_progress, and cannot directly resolve
    bad_staff_transition = client.post(
        f"/api/v1/complaints/{comp_id}/status",
        json={"new_status": "under_review"},
        headers={"Authorization": f"Bearer {staff_tok}"},
    )
    assert bad_staff_transition.status_code == 403

    prog_res = client.post(
        f"/api/v1/complaints/{comp_id}/status",
        json={"new_status": "in_progress", "note": "Crew on site."},
        headers={"Authorization": f"Bearer {staff_tok}"},
    )
    assert prog_res.status_code == 200
    assert prog_res.json()["status"] == "in_progress"

    assert client.post(
        f"/api/v1/complaints/{comp_id}/status",
        json={"new_status": "resolved"},
        headers={"Authorization": f"Bearer {staff_tok}"},
    ).status_code == 403

    # 8. Field Staff uploads resolution evidence
    ev_res = client.post(
        f"/api/v1/complaints/{comp_id}/evidence",
        data={"note": "Pothole filled and compacted."},
        files={"file": ("after.png", make_png_bytes(), "image/png")},
        headers={"Authorization": f"Bearer {staff_tok}"},
    )
    assert ev_res.status_code == 201

    # 9. Officer verifies and marks resolved
    res_done = client.post(
        f"/api/v1/complaints/{comp_id}/status",
        json={"new_status": "resolved", "note": "Verified completion."},
        headers={"Authorization": f"Bearer {officer_tok}"},
    )
    assert res_done.status_code == 200
    assert res_done.json()["status"] == "resolved"

    # 10. Public tracking strips PII & rounds coordinates; analytics & maps reflect record
    track = client.get(f"/api/v1/complaints/track/{tracking_code}")
    assert track.status_code == 200
    t_body = track.json()
    assert "reporter_id" not in t_body
    assert t_body["approx_latitude"] == 34.008
    assert len(t_body["history"]) == 4

    pub_map = client.get("/api/v1/maps/public")
    assert pub_map.status_code == 200
    assert len(pub_map.json()) == 1

    analytics = client.get("/api/v1/analytics/summary", headers={"Authorization": f"Bearer {officer_tok}"})
    assert analytics.status_code == 200
    assert analytics.json()["total_complaints"] == 1
    assert analytics.json()["by_status"]["resolved"] == 1
