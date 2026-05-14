import pytest
import requests

BASE_URL = "https://cbb6f73a-798a-4fc9-8895-b126520603df.preview.emergentagent.com"

@pytest.fixture(scope="session")
def base_url():
    return BASE_URL

@pytest.fixture
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s

@pytest.fixture(scope="session")
def admin_token():
    r = requests.post(f"{BASE_URL}/api/auth/login",
                      json={"email": "admin@finexperts.ro", "password": "Admin#2026!"},
                      timeout=15)
    if r.status_code != 200:
        pytest.skip(f"Admin login failed: {r.status_code} {r.text}")
    data = r.json()
    return data.get("token") or data.get("accessToken") or data.get("access_token")

@pytest.fixture
def admin_client(admin_token):
    s = requests.Session()
    s.headers.update({
        "Content-Type": "application/json",
        "Authorization": f"Bearer {admin_token}",
    })
    return s
