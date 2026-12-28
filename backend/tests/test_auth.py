from .conftest import register


def test_register_and_me(client):
    headers = register(client)
    res = client.get("/api/auth/me", headers=headers)
    assert res.status_code == 200
    assert res.json()["email"] == "sita@example.com"


def test_register_duplicate_email(client):
    register(client)
    res = client.post(
        "/api/auth/register",
        json={"name": "Sita", "email": "SITA@example.com", "password": "anotherpass"},
    )
    assert res.status_code == 409


def test_register_rejects_short_password(client):
    res = client.post("/api/auth/register", json={"name": "Ram", "email": "ram@example.com", "password": "short"})
    assert res.status_code == 422


def test_login_success_and_failure(client):
    register(client)
    ok = client.post("/api/auth/login", data={"username": "sita@example.com", "password": "supersecret"})
    assert ok.status_code == 200 and "access_token" in ok.json()

    bad = client.post("/api/auth/login", data={"username": "sita@example.com", "password": "wrongpass"})
    assert bad.status_code == 401


def test_protected_route_requires_token(client):
    assert client.get("/api/transactions").status_code == 401
    assert client.get("/api/transactions", headers={"Authorization": "Bearer nonsense"}).status_code == 401
