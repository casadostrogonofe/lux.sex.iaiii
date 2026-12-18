# Festas / Ingressos / Portaria (door panel) API regression tests
import os
import random
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE_URL:
    for line in open("/app/frontend/.env"):
        if line.startswith("REACT_APP_BACKEND_URL="):
            BASE_URL = line.split("=", 1)[1].strip()
BASE_URL = BASE_URL.rstrip("/")


def _env(name):
    if os.environ.get(name):
        return os.environ[name]
    for line in open("/app/backend/.env"):
        if line.startswith(name + "="):
            return line.split("=", 1)[1].strip().strip('"')
    return None


DOOR = _env("DOOR_ACCESS_CODE")
SLUG = "festa-demo-lux"
CREATED = []  # ticket codes created (for cleanup tracking)
RUN = uuid.uuid4().hex[:6]


def ip():
    return f"10.{random.randint(1,254)}.{random.randint(1,254)}.{random.randint(1,254)}"


def H(extra=None, door=True):
    h = {"Content-Type": "application/json", "X-Forwarded-For": ip()}
    if door:
        h["X-Door-Code"] = DOOR
    h.update(extra or {})
    return h


def claim(email, name="TEST_Guest", phone="11999998888", headers=None):
    return requests.post(f"{BASE_URL}/api/parties/{SLUG}/tickets",
                         json={"name": name, "email": email, "phone": phone},
                         headers=headers or H(door=False), timeout=30)


@pytest.fixture(scope="module")
def free_ticket():
    r = claim(f"delivered+t{RUN}a@resend.dev")
    assert r.status_code == 200, r.text
    d = r.json()
    CREATED.append(d["code"])
    return d


# ---------- Public party endpoints ----------
class TestPublicParties:
    def test_list_parties(self):
        r = requests.get(f"{BASE_URL}/api/parties", timeout=30)
        assert r.status_code == 200
        slugs = [p["slug"] for p in r.json()]
        assert SLUG in slugs

    def test_party_detail(self):
        r = requests.get(f"{BASE_URL}/api/parties/{SLUG}", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["slug"] == SLUG and d["capacity"] == 50 and d["ticketsOpen"] is True

    def test_party_unknown_404(self):
        r = requests.get(f"{BASE_URL}/api/parties/nope-{RUN}", timeout=30)
        assert r.status_code == 404

    def test_availability_and_claim_decrements(self):
        a1 = requests.get(f"{BASE_URL}/api/parties/{SLUG}/availability", timeout=30).json()
        assert a1["capacity"] == 50 and a1["open"] is True
        r = claim(f"delivered+t{RUN}b@resend.dev")
        assert r.status_code == 200, r.text
        d = r.json()
        CREATED.append(d["code"])
        assert d["kind"] == "free" and d["status"] == "valid"
        assert d["email_status"] in ("sent", "failed")
        a2 = requests.get(f"{BASE_URL}/api/parties/{SLUG}/availability", timeout=30).json()
        assert a2["remaining"] == a1["remaining"] - 1


# ---------- Ticket claim validation ----------
class TestClaimValidation:
    def test_phone_required(self):
        r = requests.post(f"{BASE_URL}/api/parties/{SLUG}/tickets",
                          json={"name": "TEST_x", "email": f"delivered+t{RUN}c@resend.dev"},
                          headers=H(door=False), timeout=30)
        assert r.status_code == 422

    def test_phone_short(self):
        r = claim(f"delivered+t{RUN}c@resend.dev", phone="12345")
        assert r.status_code == 422

    def test_phone_letters_padded(self):
        # 10+ chars but fewer than 10 digits
        r = claim(f"delivered+t{RUN}c@resend.dev", phone="abc-123-xyz")
        assert r.status_code == 422

    def test_invalid_email(self):
        r = claim("not-an-email")
        assert r.status_code == 422

    def test_duplicate_email_409(self, free_ticket):
        r = claim(f"delivered+t{RUN}a@resend.dev".upper())
        assert r.status_code == 409

    def test_extra_fields_ignored(self):
        r = requests.post(f"{BASE_URL}/api/parties/{SLUG}/tickets",
                          json={"name": "TEST_x", "email": "bad", "phone": "11999998888",
                                "to": "x@y.com", "html": "<b>", "subject": "s"},
                          headers=H(door=False), timeout=30)
        assert r.status_code == 422  # still validated; no recipient injection

    def test_rate_limit_429(self):
        h = H(door=False)
        codes = [claim("invalid-email", headers=h).status_code for _ in range(6)]
        # invalid bodies -> 422 still count? rate limit dependency runs before body validation
        assert 429 in codes, codes


# ---------- Ticket public info + QR ----------
class TestTicketInfo:
    def test_ticket_info(self, free_ticket):
        r = requests.get(f"{BASE_URL}/api/tickets/{free_ticket['code']}", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["party_slug"] == SLUG and d["name"] == "TEST_Guest"
        assert "email" not in d and "phone" not in d

    def test_qr_png(self, free_ticket):
        r = requests.get(f"{BASE_URL}/api/tickets/{free_ticket['code']}/qr.png", timeout=30)
        assert r.status_code == 200
        assert r.headers["content-type"].startswith("image/png")
        assert r.content[:4] == b"\x89PNG"

    def test_unknown_ticket(self):
        assert requests.get(f"{BASE_URL}/api/tickets/zzzz{RUN}", timeout=30).status_code == 404
        assert requests.get(f"{BASE_URL}/api/tickets/zzzz{RUN}/qr.png", timeout=30).status_code == 404


# ---------- Door panel ----------
class TestDoor:
    def test_login_ok(self):
        r = requests.post(f"{BASE_URL}/api/door/login", headers=H(), timeout=30)
        assert r.status_code == 200 and r.json()["ok"] is True

    def test_login_wrong_and_missing(self):
        assert requests.post(f"{BASE_URL}/api/door/login", headers=H({"X-Door-Code": "wrong"}), timeout=30).status_code == 401
        assert requests.get(f"{BASE_URL}/api/door/parties", headers=H(door=False), timeout=30).status_code == 401
        assert requests.get(f"{BASE_URL}/api/door/parties/{SLUG}/tickets", headers=H(door=False), timeout=30).status_code == 401

    def test_bruteforce_429(self):
        h = H({"X-Door-Code": "wrong"})
        codes = [requests.get(f"{BASE_URL}/api/door/parties", headers=h, timeout=30).status_code for _ in range(11)]
        assert codes[-1] == 429, codes
        # even correct code from that IP is blocked
        h2 = dict(h, **{"X-Door-Code": DOOR})
        assert requests.get(f"{BASE_URL}/api/door/parties", headers=h2, timeout=30).status_code == 429

    def test_door_parties(self):
        r = requests.get(f"{BASE_URL}/api/door/parties", headers=H(), timeout=30)
        assert r.status_code == 200 and SLUG in [p["slug"] for p in r.json()]

    def test_guest_list(self, free_ticket):
        r = requests.get(f"{BASE_URL}/api/door/parties/{SLUG}/tickets", headers=H(), timeout=30)
        assert r.status_code == 200
        d = r.json()
        for k in ("free", "cortesia", "vip", "checked_in", "total"):
            assert k in d["stats"]
        g = [x for x in d["guests"] if x["code"] == free_ticket["code"]]
        assert g and g[0]["email"] == f"delivered+t{RUN}a@resend.dev"

    def test_courtesy_vip_no_capacity(self):
        a1 = requests.get(f"{BASE_URL}/api/parties/{SLUG}/availability", timeout=30).json()
        r = requests.post(f"{BASE_URL}/api/door/parties/{SLUG}/courtesies", headers=H(),
                          json={"name": "TEST_VIP", "email": f"delivered+t{RUN}v@resend.dev", "kind": "vip"}, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        CREATED.append(d["code"])
        assert d["kind"] == "vip"
        a2 = requests.get(f"{BASE_URL}/api/parties/{SLUG}/availability", timeout=30).json()
        assert a2["remaining"] == a1["remaining"]

    def test_courtesy_bad_kind(self):
        r = requests.post(f"{BASE_URL}/api/door/parties/{SLUG}/courtesies", headers=H(),
                          json={"name": "TEST_X", "email": f"delivered+t{RUN}k@resend.dev", "kind": "free"}, timeout=30)
        assert r.status_code == 422

    def test_courtesy_unauth(self):
        r = requests.post(f"{BASE_URL}/api/door/parties/{SLUG}/courtesies", headers=H(door=False),
                          json={"name": "TEST_X", "email": f"delivered+t{RUN}k@resend.dev", "kind": "vip"}, timeout=30)
        assert r.status_code == 401

    def test_resend(self, free_ticket):
        r = requests.post(f"{BASE_URL}/api/door/tickets/{free_ticket['code']}/resend", headers=H(), timeout=30)
        assert r.status_code == 200 and r.json()["email_status"] in ("sent", "failed")
        assert requests.post(f"{BASE_URL}/api/door/tickets/zz{RUN}zzzz/resend", headers=H(), timeout=30).status_code == 404

    def test_checkin_flow(self, free_ticket):
        code = free_ticket["code"]
        r = requests.post(f"{BASE_URL}/api/door/checkin", headers=H(), json={"code": code, "party_slug": "other-party"}, timeout=30)
        assert r.status_code == 409
        r = requests.post(f"{BASE_URL}/api/door/checkin", headers=H(), json={"code": code, "party_slug": SLUG}, timeout=30)
        assert r.status_code == 200 and r.json()["status"] == "checked_in"
        r = requests.post(f"{BASE_URL}/api/door/checkin", headers=H(), json={"code": code, "party_slug": SLUG}, timeout=30)
        assert r.status_code == 409 and "Ingresso já utilizado" in r.json()["detail"]
        r = requests.post(f"{BASE_URL}/api/door/checkin", headers=H(), json={"code": f"unknown{RUN}", "party_slug": SLUG}, timeout=30)
        assert r.status_code == 404
        t = requests.get(f"{BASE_URL}/api/tickets/{code}", timeout=30).json()
        assert t["status"] == "checked_in" and t["checked_in_at"]

    def test_zz_dump_created(self):
        with open("/tmp/party_test_codes.txt", "a") as f:
            for c in CREATED:
                f.write(c + "\n")
