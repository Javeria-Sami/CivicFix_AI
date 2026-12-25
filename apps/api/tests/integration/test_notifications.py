from __future__ import annotations

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.permissions import RoleSlug
from tests.conftest import create_test_user


def test_notifications_auth_isolation_pagination_and_lifecycle(client: TestClient, db_session: Session):
    # 1. Unauthenticated access returns 401
    assert client.get("/api/v1/notifications").status_code == 401
    assert client.get("/api/v1/notifications/unread-count").status_code == 401
    assert client.patch("/api/v1/notifications/read-all").status_code == 401

    cit1, cit1_tok = create_test_user(db_session, "notif.cit1@example.com", RoleSlug.CITIZEN)
    _, cit2_tok = create_test_user(db_session, "notif.cit2@example.com", RoleSlug.CITIZEN)
    staff, staff_tok = create_test_user(db_session, "notif.staff@example.com", RoleSlug.FIELD_STAFF)
    _, officer_tok = create_test_user(db_session, "notif.off@example.com", RoleSlug.COMPLAINT_OFFICER)

    cats = client.get("/api/v1/categories").json()
    cat_id = cats[0]["id"]

    # 2. Successful complaint submission creates notification for cit1
    c_res = client.post(
        "/api/v1/complaints",
        json={
            "category_id": cat_id,
            "description": "Notification lifecycle test pothole on main street.",
            "latitude": 34.0151,
            "longitude": 71.5249,
        },
        headers={"Authorization": f"Bearer {cit1_tok}"},
    )
    assert c_res.status_code == 201
    comp_id = c_res.json()["id"]

    # 3. Failed business operation (invalid transition submitted -> resolved) must NOT create notification
    bad_status = client.post(
        f"/api/v1/complaints/{comp_id}/status",
        json={"new_status": "resolved"},
        headers={"Authorization": f"Bearer {officer_tok}"},
    )
    assert bad_status.status_code == 400
    assert client.get("/api/v1/notifications/unread-count", headers={"Authorization": f"Bearer {cit1_tok}"}).json()["unread_count"] == 1

    # 4. Officer assigns -> creates notification for BOTH field_staff and citizen
    assert client.post(
        f"/api/v1/complaints/{comp_id}/assign",
        json={"assigned_to": str(staff.id)},
        headers={"Authorization": f"Bearer {officer_tok}"},
    ).status_code == 201

    assert client.get("/api/v1/notifications/unread-count", headers={"Authorization": f"Bearer {staff_tok}"}).json()["unread_count"] == 1
    assert client.get("/api/v1/notifications/unread-count", headers={"Authorization": f"Bearer {cit1_tok}"}).json()["unread_count"] == 2

    # 5. Field staff moves in_progress, officer resolves -> citizen has 4 unread
    assert client.post(
        f"/api/v1/complaints/{comp_id}/status",
        json={"new_status": "in_progress"},
        headers={"Authorization": f"Bearer {staff_tok}"},
    ).status_code == 200
    assert client.post(
        f"/api/v1/complaints/{comp_id}/status",
        json={"new_status": "resolved", "note": "Done"},
        headers={"Authorization": f"Bearer {officer_tok}"},
    ).status_code == 200
    assert client.get("/api/v1/notifications/unread-count", headers={"Authorization": f"Bearer {cit1_tok}"}).json()["unread_count"] == 4

    # 6. Citizen 2 cannot see or mark Citizen 1's notifications
    assert client.get("/api/v1/notifications", headers={"Authorization": f"Bearer {cit2_tok}"}).json()["total"] == 0
    cit1_page1 = client.get("/api/v1/notifications?page=1&page_size=2", headers={"Authorization": f"Bearer {cit1_tok}"}).json()
    assert cit1_page1["total"] == 4
    assert cit1_page1["total_pages"] == 2
    assert len(cit1_page1["items"]) == 2
    first_notif_id = cit1_page1["items"][0]["id"]

    assert client.patch(
        f"/api/v1/notifications/{first_notif_id}/read",
        headers={"Authorization": f"Bearer {cit2_tok}"},
    ).status_code == 403

    # 7. Mark-one-as-read works & updates unread count
    mark_one = client.patch(
        f"/api/v1/notifications/{first_notif_id}/read",
        headers={"Authorization": f"Bearer {cit1_tok}"},
    )
    assert mark_one.status_code == 200
    assert mark_one.json()["is_read"] is True
    assert mark_one.json()["read_at"] is not None
    assert client.get("/api/v1/notifications/unread-count", headers={"Authorization": f"Bearer {cit1_tok}"}).json()["unread_count"] == 3

    # 8. Mark-all-as-read works
    mark_all = client.patch("/api/v1/notifications/read-all", headers={"Authorization": f"Bearer {cit1_tok}"})
    assert mark_all.status_code == 200
    assert mark_all.json()["marked_count"] == 3
    assert client.get("/api/v1/notifications/unread-count", headers={"Authorization": f"Bearer {cit1_tok}"}).json()["unread_count"] == 0
