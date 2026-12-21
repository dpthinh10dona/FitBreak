"""Offline browser auth contracts. No calls to the project or live identities."""
import os
from pathlib import Path
import sys
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock
from urllib.parse import parse_qs, urlparse
from uuid import uuid4

import httpx
import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ.setdefault("SUPABASE_URL", "https://example.supabase.co")
os.environ.setdefault("SUPABASE_KEY", "offline-test-key")

from app.core import auth, security
from app.router import auth_route as routes

EMAIL = "player@example.org"
FORM = {"email": EMAIL, "username": "Runner", "password": "Sample-pass-A123"}
TOKENS = {"user": {"id": "player"}, "expires_in": 3600, "access_token": "test-access",
          "refresh_token": "test-refresh"}


@pytest.fixture
def browser(monkeypatch):
    app = FastAPI()
    app.add_middleware(security.SecurityMiddleware)
    app.include_router(routes.router)
    monkeypatch.setattr(security, "ALLOWED_ORIGINS", ["https://app.example.org"])
    monkeypatch.setattr(routes._limiter, "is_allowed", AsyncMock(return_value=(True, 0)))
    remote = Mock(return_value=httpx.Response(200, json={}))
    monkeypatch.setattr(routes.httpx, "request", remote)
    with TestClient(app, base_url="https://testserver") as client:
        client.headers.update({"Origin": "https://app.example.org",
                               "X-CSRF-Token": client.get("/session/csrf").json()["csrf"]})
        yield client, remote


@pytest.mark.parametrize("code,status", [("user_already_exists", 200), ("unexpected_failure", 400),
                                        ("over_email_send_rate_limit", 429)])
def test_registration_private_errors(browser, code, status):
    client, remote = browser
    remote.return_value = httpx.Response(429 if status == 429 else 422,
                                         json={"error_code": code, "message": EMAIL})
    res = client.post("/register", json=FORM)
    assert res.status_code == status
    assert EMAIL not in res.text
    if status == 200:
        assert res.json() == {"success": True}


def test_csrf_and_validation(browser):
    client, remote = browser
    for headers in ({"Origin": "https://untrusted.example.org"}, {"X-CSRF-Token": "bad"}):
        assert client.post("/register", json=FORM, headers=headers).status_code == 403
    for bad in ({"password": "alllowercase"}, {"username": "AdMiN"}, {"username": "a b"}):
        assert client.post("/register", json=FORM | bad).status_code == 422
    remote.assert_not_called()


@pytest.mark.parametrize("identifier", ["Runner", EMAIL])
def test_login_has_only_cookies(browser, monkeypatch, identifier):
    client, remote = browser
    lookup = Mock(return_value=EMAIL)
    monkeypatch.setattr(routes, "rpc", lookup)
    remote.return_value = httpx.Response(200, json=TOKENS)
    result = client.post("/login", json={"identifier": identifier, "password": FORM["password"]})
    assert result.json() == {"success": True}
    assert remote.call_args.kwargs["json"]["email"] == EMAIL
    assert lookup.call_count == int(identifier != EMAIL)
    assert all("HttpOnly" in h for h in result.headers.get_list("set-cookie"))
    assert client.cookies["access_token"] == "test-access"
    assert client.post("/session/refresh").json() == {"success": True}
    assert client.post("/session/logout").json()["revoked"]
    assert "access_token" not in client.cookies and "refresh_token" not in client.cookies


def test_pkce_browser_binding(browser):
    client, remote = browser
    data = {"code": str(uuid4())}
    assert client.post("/auth/exchange", json=data).status_code == 400
    url = client.post("/auth/google").json()["url"]
    query = parse_qs(urlparse(url).query)
    assert query["provider"] == ["google"] and query["code_challenge_method"] == ["s256"]
    verifier = client.cookies["fb_pkce"]
    assert verifier not in url
    remote.return_value = httpx.Response(200, json=TOKENS)
    assert client.post("/auth/exchange", json=data).json() == {"success": True}
    assert remote.call_args.kwargs["json"]["code_verifier"] == verifier
    assert client.post("/auth/exchange", json=data).status_code == 400


def test_signup_otp_and_recovery(browser):
    client, remote = browser
    assert client.post("/register", json=FORM).status_code == 200
    assert remote.call_args.kwargs["json"]["data"]["preferred_handle"] == "runner"
    assert "access_token" not in client.cookies
    code = {"email": EMAIL, "code": "123456"}
    remote.return_value = httpx.Response(200, json=TOKENS)
    assert client.post("/auth/confirm", json=code).status_code == 200
    assert remote.call_args.kwargs["json"]["type"] == "signup"
    remote.side_effect = [httpx.Response(200, json=data) for data in (TOKENS, TOKENS["user"], {}, {})]
    assert client.post("/auth/reset", json=code | {"password": FORM["password"]}).status_code == 200
    assert remote.call_args_list[-4].kwargs["json"]["type"] == "recovery"
    assert remote.call_args.args[1].endswith("scope=global")
    assert "access_token" not in client.cookies


def test_revocation_and_mfa_gate(monkeypatch):
    request = SimpleNamespace(cookies={"access_token": "verified"}, headers={},
                              url=SimpleNamespace(path="/profiles/me"))
    user = SimpleNamespace(id="owner", email_confirmed_at=True, model_dump=lambda: {})
    monkeypatch.setattr(auth, "supabase", SimpleNamespace(auth=Mock(get_user=Mock(
        return_value=SimpleNamespace(user=user)))))
    monkeypatch.setattr(auth.jwt, "decode", lambda *a, **kw: {"sub": "owner", "session_id": "s"})
    service = Mock()
    monkeypatch.setattr(auth, "service_client", lambda: service)
    for state, status in [(None, 401), ({"mfa": True}, 403)]:
        service.rpc.return_value.execute.return_value.data = state
        with pytest.raises(HTTPException) as error:
            auth.get_current_user(request)
        assert error.value.status_code == status
