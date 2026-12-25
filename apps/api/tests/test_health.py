from fastapi.testclient import TestClient


def test_health_ok(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database"] == "connected"


def test_health_degraded_when_db_down(client: TestClient, monkeypatch):
    monkeypatch.setattr("app.main.check_db_health", lambda: (False, "unavailable"))
    response = client.get("/health")
    assert response.status_code == 503
    assert response.json()["status"] == "degraded"
    assert response.json()["database"] == "unavailable"


def test_api_root_and_openapi(client: TestClient):
    assert client.get("/api/v1").status_code == 200
    openapi = client.get("/openapi.json")
    assert openapi.status_code == 200
    assert "/api/v1/complaints" in openapi.json()["paths"]
