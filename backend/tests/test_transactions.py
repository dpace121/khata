from .conftest import register


def add(client, headers, **overrides):
    body = {"type": "expense", "amount": 450, "category": "Food", "note": "Momo", "date": "2026-11-10"}
    body.update(overrides)
    res = client.post("/api/transactions", json=body, headers=headers)
    assert res.status_code == 201, res.text
    return res.json()


def test_create_and_list(client, auth_headers):
    add(client, auth_headers)
    add(client, auth_headers, type="income", amount=60000, category="Salary", date="2026-11-01")
    res = client.get("/api/transactions?month=2026-11", headers=auth_headers)
    assert res.status_code == 200
    items = res.json()
    assert len(items) == 2
    assert items[0]["date"] == "2026-11-10"  # newest first


def test_month_filter_excludes_other_months(client, auth_headers):
    add(client, auth_headers, date="2026-10-31")
    add(client, auth_headers, date="2026-11-01")
    add(client, auth_headers, date="2026-12-01")
    res = client.get("/api/transactions?month=2026-11", headers=auth_headers)
    assert [t["date"] for t in res.json()] == ["2026-11-01"]


def test_invalid_input_rejected(client, auth_headers):
    base = {"type": "expense", "amount": 100, "category": "Food", "date": "2026-11-01"}
    for bad in ({"amount": 0}, {"amount": -5}, {"type": "loan"}, {"category": "   "}, {"date": "not-a-date"}):
        res = client.post("/api/transactions", json={**base, **bad}, headers=auth_headers)
        assert res.status_code == 422, bad


def test_update_and_delete(client, auth_headers):
    tx = add(client, auth_headers)
    res = client.put(f"/api/transactions/{tx['id']}", json={"amount": 500.5, "note": None}, headers=auth_headers)
    assert res.status_code == 200
    assert res.json()["amount"] == 500.5 and res.json()["note"] is None

    assert client.delete(f"/api/transactions/{tx['id']}", headers=auth_headers).status_code == 204
    assert client.get("/api/transactions", headers=auth_headers).json() == []


def test_users_cannot_touch_each_others_data(client, auth_headers):
    tx = add(client, auth_headers)
    other = register(client, email="hari@example.com")
    assert client.get("/api/transactions", headers=other).json() == []
    assert client.put(f"/api/transactions/{tx['id']}", json={"amount": 1}, headers=other).status_code == 404
    assert client.delete(f"/api/transactions/{tx['id']}", headers=other).status_code == 404


def test_summary(client, auth_headers):
    add(client, auth_headers, type="income", amount=60000, category="Salary", date="2026-11-01")
    add(client, auth_headers, amount=15000, category="Rent", date="2026-11-02")
    add(client, auth_headers, amount=450, category="Food", date="2026-11-05")
    add(client, auth_headers, amount=550, category="Food", date="2026-11-06")
    add(client, auth_headers, amount=999, category="Food", date="2026-09-15")

    s = client.get("/api/summary?month=2026-11&months=3", headers=auth_headers).json()
    assert s["income"] == 60000
    assert s["expense"] == 16000
    assert s["balance"] == 44000
    assert s["expense_by_category"] == [
        {"category": "Rent", "total": 15000},
        {"category": "Food", "total": 1000},
    ]
    assert [m["month"] for m in s["trend"]] == ["2026-09", "2026-10", "2026-11"]
    assert s["trend"][0]["expense"] == 999
    assert s["trend"][1] == {"month": "2026-10", "income": 0, "expense": 0}


def test_summary_across_year_boundary(client, auth_headers):
    s = client.get("/api/summary?month=2026-02&months=4", headers=auth_headers).json()
    assert [m["month"] for m in s["trend"]] == ["2025-11", "2025-12", "2026-01", "2026-02"]


def test_summary_rejects_bad_month(client, auth_headers):
    assert client.get("/api/summary?month=2026-13", headers=auth_headers).status_code == 422
