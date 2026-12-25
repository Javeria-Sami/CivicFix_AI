from __future__ import annotations

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.permissions import RoleSlug
from app.services.auth_service import create_password_reset_token
from tests.conftest import create_test_user


def test_register_login_and_duplicate_rejection(client: TestClient):
    res = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Amina Khan", "email": "amina@example.com", "password": "Password123!"},
    )
    assert res.status_code == 201
    body = res.json()
    assert body["role"]["slug"] == "citizen"
    assert "password_hash" not in body

    dup = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Amina Two", "email": "amina@example.com", "password": "Password123!"},
    )
    assert dup.status_code == 409

    login_ok = client.post(
        "/api/v1/auth/login",
        json={"email": "amina@example.com", "password": "Password123!"},
    )
    assert login_ok.status_code == 200
    token = login_ok.json()["access_token"]

    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "amina@example.com"


def test_login_invalid_and_inactive_user(client: TestClient, db_session: Session):
    create_test_user(db_session, "inactive@example.com", RoleSlug.CITIZEN, is_active=False)

    bad_pw = client.post("/api/v1/auth/login", json={"email": "missing@example.com", "password": "abc"})
    assert bad_pw.status_code == 401

    inactive = client.post("/api/v1/auth/login", json={"email": "inactive@example.com", "password": "StrongPass123!"})
    assert inactive.status_code == 401


def test_password_reset_flow(client: TestClient, db_session: Session):
    create_test_user(db_session, "reset@example.com", RoleSlug.CITIZEN)
    forgot = client.post("/api/v1/auth/forgot-password", json={"email": "reset@example.com"})
    assert forgot.status_code == 202

    reset_token = create_password_reset_token(db_session, "reset@example.com")
    assert reset_token is not None

    done = client.post(
        "/api/v1/auth/reset-password",
        json={"token": reset_token, "new_password": "NewStrongPassword99!"},
    )
    assert done.status_code == 200

    login_new = client.post(
        "/api/v1/auth/login",
        json={"email": "reset@example.com", "password": "NewStrongPassword99!"},
    )
    assert login_new.status_code == 200


def test_rbac_admin_staff_management_and_escalation_guard(client: TestClient, db_session: Session):
    _, citizen_tok = create_test_user(db_session, "cit@example.com", RoleSlug.CITIZEN)
    _, officer_tok = create_test_user(db_session, "off@example.com", RoleSlug.COMPLAINT_OFFICER)
    _, admin_tok = create_test_user(db_session, "adm@example.com", RoleSlug.AUTHORITY_ADMIN)

    staff_payload = {
        "full_name": "Bilal Field",
        "email": "bilal.field@example.com",
        "password": "FieldPass123!",
        "role_slug": "field_staff",
    }

    # Citizen & Officer cannot create staff
    assert client.post("/api/v1/users/staff", json=staff_payload, headers={"Authorization": f"Bearer {citizen_tok}"}).status_code == 403
    assert client.post("/api/v1/users/staff", json=staff_payload, headers={"Authorization": f"Bearer {officer_tok}"}).status_code == 403

    # Admin can create staff
    created = client.post("/api/v1/users/staff", json=staff_payload, headers={"Authorization": f"Bearer {admin_tok}"})
    assert created.status_code == 201
    assert created.json()["role"]["slug"] == "field_staff"
