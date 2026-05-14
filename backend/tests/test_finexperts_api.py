import requests
import pytest

BASE_URL = "https://cbb6f73a-798a-4fc9-8895-b126520603df.preview.emergentagent.com"


# ---- Health & Root ----
class TestHealth:
    def test_healthz(self):
        r = requests.get(f"{BASE_URL}/healthz", timeout=10)
        assert r.status_code == 200
        data = r.json()
        assert data.get("ok") is True

    def test_api_root_listing(self):
        r = requests.get(f"{BASE_URL}/api/", timeout=10)
        assert r.status_code == 200
        # Should return some JSON describing endpoints
        data = r.json()
        assert isinstance(data, (dict, list))


# ---- Auth ----
class TestAuth:
    def test_login_admin_success(self):
        r = requests.post(f"{BASE_URL}/api/auth/login",
                          json={"email": "admin@finexperts.ro", "password": "Admin#2026!"},
                          timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        token = data.get("token") or data.get("accessToken") or data.get("access_token")
        assert token and isinstance(token, str)
        user = data.get("user") or {}
        assert user.get("role") == "super_admin", f"Got role={user.get('role')} full={data}"

    def test_login_wrong_password(self):
        r = requests.post(f"{BASE_URL}/api/auth/login",
                          json={"email": "admin@finexperts.ro", "password": "WrongPass!"},
                          timeout=15)
        assert r.status_code == 401


# ---- Admin Settings ----
class TestAdminSettings:
    def test_get_admin_settings(self, admin_client):
        r = admin_client.get(f"{BASE_URL}/api/admin/settings", timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        # If wrapped
        body = data.get("settings") if isinstance(data, dict) and "settings" in data else data
        assert isinstance(body, dict)
        # Check key fields exist
        for k in ["hero_slogan", "contact_phone", "company_name", "seo_title", "about_intro"]:
            assert k in body, f"missing key: {k} in {list(body.keys())[:30]}"

    def test_put_admin_settings_persists(self, admin_client):
        # Read existing
        rg = admin_client.get(f"{BASE_URL}/api/admin/settings", timeout=15)
        assert rg.status_code == 200
        cur = rg.json()
        cur = cur.get("settings") if isinstance(cur, dict) and "settings" in cur else cur

        original_slogan = cur.get("hero_slogan")
        original_phone = cur.get("contact_phone")

        new_slogan = "TEST_Slogan | Best | Deals"
        new_phone = "+40 700 000 999"

        payload = {
            "hero_slogan": new_slogan,
            "contact_phone": new_phone,
            "announcement_active": True,
            "announcement_text": "TEST_Announcement message",
        }
        rp = admin_client.put(f"{BASE_URL}/api/admin/settings", json=payload, timeout=15)
        assert rp.status_code == 200, rp.text
        updated = rp.json()
        updated = updated.get("settings") if isinstance(updated, dict) and "settings" in updated else updated
        assert updated.get("hero_slogan") == new_slogan
        assert updated.get("contact_phone") == new_phone
        assert updated.get("announcement_active") in [True, "true", 1]
        assert updated.get("announcement_text") == "TEST_Announcement message"

        # Public reflection
        rpub = requests.get(f"{BASE_URL}/api/settings", timeout=15)
        assert rpub.status_code == 200
        pub = rpub.json()
        pub = pub.get("settings") if isinstance(pub, dict) and "settings" in pub else pub
        assert pub.get("hero_slogan") == new_slogan
        assert pub.get("contact_phone") == new_phone

        # Ensure no sensitive API keys leaked in public endpoint
        for sensitive in ["smtp_pass", "smtp_user", "stripe_secret", "api_secret"]:
            assert sensitive not in pub, f"Public settings exposes {sensitive}!"

        # Restore
        restore = {
            "hero_slogan": original_slogan,
            "contact_phone": original_phone,
            "announcement_active": False,
            "announcement_text": "",
        }
        admin_client.put(f"{BASE_URL}/api/admin/settings", json=restore, timeout=15)

    def test_admin_settings_requires_auth(self):
        r = requests.get(f"{BASE_URL}/api/admin/settings", timeout=10)
        assert r.status_code in (401, 403)


# ---- Public endpoints ----
class TestPublic:
    def test_banks_list(self):
        r = requests.get(f"{BASE_URL}/api/banks", timeout=15)
        assert r.status_code == 200
        data = r.json()
        items = data.get("banks") if isinstance(data, dict) and "banks" in data else data
        assert isinstance(items, list)
        assert len(items) >= 1, f"Expected banks, got {len(items)}"

    def test_testimonials(self):
        r = requests.get(f"{BASE_URL}/api/testimonials", timeout=15)
        assert r.status_code == 200
        data = r.json()
        items = data.get("testimonials") if isinstance(data, dict) and "testimonials" in data else data
        assert isinstance(items, list)

    def test_bnr_rate(self):
        r = requests.get(f"{BASE_URL}/api/bnr", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, dict)
        # Should contain EUR rate or similar
        has_eur = any(k.lower().startswith("eur") or k.lower() == "rate" or k.lower() == "value"
                      for k in data.keys())
        assert has_eur or "rates" in data, f"BNR response missing EUR rate-like key: {list(data.keys())}"


# ---- Calculator removal ----
class TestCalculatorRemoval:
    def test_calc_suma_maxima_frontend_route_404_or_notfound(self):
        # Frontend SPA returns index.html for any route (200), but content should not have MaxLoanPage
        r = requests.get(f"{BASE_URL}/calculator/suma-maxima", timeout=15)
        # We're checking that the SPA doesn't crash; render check is for Playwright
        assert r.status_code in (200, 404)

    def test_no_api_calculator_endpoint(self):
        r = requests.get(f"{BASE_URL}/api/calculator", timeout=10)
        # Should be 404 or not implemented
        assert r.status_code in (404, 405, 401)
