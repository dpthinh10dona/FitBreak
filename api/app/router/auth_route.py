"""Browser authentication. Supabase credentials stay in HttpOnly cookies."""
import base64
import hashlib
import os
import secrets
from urllib.parse import urlencode
from uuid import UUID

import httpx
from starlette.concurrency import run_in_threadpool
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field

from app.core.audit import audit_event
from app.core.auth import get_current_user
from app.core.database import SUPABASE_KEY, SUPABASE_URL, service_client
from app.core.rate_limiter import RateLimiter, _limiter
from app.core.security import IS_PRODUCTION
from app.schemas.logIn import logIn
from app.schemas.signUp import Handle, Password, signUp

router = APIRouter()
AUTH = SUPABASE_URL.rstrip("/") + "/auth/v1"
FRONTEND = os.getenv("FRONTEND_URL", "http://localhost:5173").rstrip("/")
MAIL_LIMIT = [Depends(RateLimiter(5, 300, "auth:mail"))]
VERIFY_LIMIT = [Depends(RateLimiter(8, 300, "auth:verify"))]


class Mail(BaseModel):
    captcha: str = Field("", max_length=2048, repr=False)
    email: EmailStr


class Confirmation(Mail):
    code: str = Field(pattern=r"^[0-9]{6,10}$", repr=False)


class Reset(Confirmation, Password):
    totp: str | None = Field(None, pattern=r"^[0-9]{6}$", repr=False)


class Exchange(BaseModel):
    code: str = Field(min_length=8, max_length=512, repr=False)


class Factor(BaseModel):
    factor_id: UUID
    code: str = Field(pattern=r"^[0-9]{6}$", repr=False)


def cookie(response, name, value, age, path="/"):
    secure = IS_PRODUCTION or os.getenv("COOKIE_SECURE", "false").lower() == "true"
    same = os.getenv("COOKIE_SAMESITE", "lax").lower()
    response.set_cookie(name, value, httponly=True, secure=secure, samesite=same,
                        path=path, max_age=age)
    # CHIPS for browsers partitioning third-party cookies (Vercel / Render).
    if same == "none" and secure:
        key, header = response.raw_headers[-1]
        response.raw_headers[-1] = (key, header + b"; Partitioned")


def set_session(response, data):
    if not data.get("access_token") or not data.get("refresh_token"):
        raise HTTPException(401, "invalid_credentials")
    cookie(response, "access_token", data["access_token"], min(3600, int(data["expires_in"])))
    cookie(response, "refresh_token", data["refresh_token"], 30 * 86400, "/session")
    return {"success": True}


def clear(response):
    cookie(response, "access_token", "", 0)
    cookie(response, "refresh_token", "", 0, "/session")
    cookie(response, "fb_pkce", "", 0, "/auth/exchange")


def captcha(data):
    return {"gotrue_meta_security": {"captcha_token": data.captcha}} if data.captcha else {}


def provider(path, body=None, token=None, method="POST", *, private_mail=False):
    headers = {"apikey": SUPABASE_KEY}
    if token:
        headers["Authorization"] = "Bearer " + token
    try:
        result = httpx.request(method, AUTH + path, headers=headers, json=body, timeout=8)
        if result.status_code == 429:
            raise HTTPException(429, "rate_limit")
        if result.status_code >= 500:
            raise HTTPException(503, "auth_unavailable")
        if not result.is_success:
            code = result.json().get("error_code")
            if code == "captcha_failed":
                raise HTTPException(400, "captcha")
            if private_mail and code in {"user_already_exists", "email_exists", "user_not_found",
                                         "email_not_confirmed", "email_already_confirmed"}:
                return {}
            if code in {"weak_password", "same_password"}:
                raise HTTPException(400, "password_policy")
            raise HTTPException(400, "invalid_request")
        return result.json() if result.content else {}
    except (httpx.HTTPError, ValueError) as exc:
        raise HTTPException(503, "auth_unavailable") from exc


def rpc(name, **params):
    try:
        return service_client().rpc("fitbreak_" + name, params).execute().data
    except Exception as exc:
        raise HTTPException(503, "auth_unavailable") from exc


@router.get("/session/csrf")
def csrf(request: Request, response: Response):
    nonce = request.cookies.get("fb_csrf") or secrets.token_urlsafe(32)
    cookie(response, "fb_csrf", nonce, 86400)
    return {"csrf": nonce}


@router.post("/register", dependencies=MAIL_LIMIT)
def register(data: signUp, request: Request):
    # Preferred handle only. Metadata is user-editable, never a source of authority.
    result = provider("/signup", {**captcha(data), "email": data.email, "password": data.password,
                                 "data": {"preferred_handle": data.username}}, private_mail=True)
    if result.get("access_token"):
        provider("/logout?scope=local", token=result["access_token"])
        raise HTTPException(503, "confirmation_disabled")
    audit_event("auth.register", request, user_id=data.email, outcome="requested")
    return {"success": True}


@router.post("/auth/resend", dependencies=MAIL_LIMIT)
def resend(data: Mail):
    provider("/resend", {**captcha(data), "email": data.email, "type": "signup"}, private_mail=True)
    return {"success": True}


@router.post("/auth/confirm", dependencies=VERIFY_LIMIT)
def confirm(data: Confirmation, response: Response):
    return set_session(response, provider("/verify", {"email": data.email, "token": data.code, "type": "signup"}))


@router.post("/auth/forgot", dependencies=MAIL_LIMIT)
def forgot(data: Mail):
    provider("/recover", {**captcha(data), "email": data.email}, private_mail=True)
    return {"success": True}


def challenge(token, factor_id, code):
    path = f"/factors/{UUID(str(factor_id))}"
    challenge_id = provider(path + "/challenge", {}, token)["id"]
    return provider(path + "/verify", {"challenge_id": challenge_id, "code": code}, token)


@router.post("/auth/reset", dependencies=VERIFY_LIMIT)
def reset(data: Reset, request: Request, response: Response):
    result = provider("/verify", {"email": data.email, "token": data.code, "type": "recovery"})
    token = result["access_token"]
    scope = "local"
    try:
        user = provider("/user", token=token, method="GET")
        factors = verified(user)
        if factors:
            if not data.totp:
                raise HTTPException(400, "totp_required")
            token = challenge(token, factors[0], data.totp)["access_token"]
        provider("/user", {"password": data.password}, token, "PUT")
        scope = "global"
        audit_event("auth.password", request, user_id=user["id"], outcome="changed")
    finally:
        clear(response)
        provider("/logout?scope=" + scope, token=token)
    return {"success": True}


@router.post("/login", dependencies=[Depends(RateLimiter(10, 60, "auth:login"))])
async def login(data: logIn, request: Request, response: Response):
    value = data.identifier.strip().lower()
    email = value if "@" in value else await run_in_threadpool(rpc, "login_email", p_handle=value)
    account = hashlib.sha256((email or value).lower().encode()).hexdigest()
    allowed, retry = await _limiter.is_allowed("auth-account:" + account, 5, 300)
    if not allowed:
        audit_event("auth.login", request, user_id=value, outcome="rate_limited")
        raise HTTPException(429, "rate_limit", headers={"Retry-After": str(retry)})
    try:
        result = await run_in_threadpool(provider, "/token?grant_type=password",
                                         {**captcha(data), "email": email or "missing@example.invalid", "password": data.password})
        if not email:
            raise HTTPException(400)
        status = set_session(response, result)
    except HTTPException as exc:
        audit_event("auth.login", request, user_id=value, outcome="failure")
        if exc.status_code == 400:
            raise HTTPException(401, "invalid_credentials") from exc
        raise
    audit_event("auth.login", request, user_id=value, outcome="success")
    return status


@router.post("/auth/google", dependencies=[Depends(RateLimiter(10, 60))])
def google(response: Response):
    verifier = secrets.token_urlsafe(48)
    digest = hashlib.sha256(verifier.encode()).digest()
    params = urlencode({"provider": "google", "redirect_to": FRONTEND + "/",
                        "code_challenge": base64.urlsafe_b64encode(digest).decode().rstrip("="),
                        "code_challenge_method": "s256"})
    cookie(response, "fb_pkce", verifier, 600, "/auth/exchange")
    return {"url": AUTH + "/authorize?" + params}


@router.post("/auth/exchange", dependencies=VERIFY_LIMIT)
def exchange(data: Exchange, request: Request, response: Response):
    verifier = request.cookies.get("fb_pkce")
    if not verifier:
        raise HTTPException(400, "callback_expired")
    result = provider("/token?grant_type=pkce", {"auth_code": str(data.code), "code_verifier": verifier})
    cookie(response, "fb_pkce", "", 0, "/auth/exchange")
    audit_event("auth.google", request, user_id=result["user"]["id"], outcome="success")
    return set_session(response, result)


def verified(user):
    return [str(f["id"]) for f in user.get("factors") or [] if f["status"] == "verified"]


@router.get("/session/me")
def me(ctx=Depends(get_current_user)):
    info, user = ctx["state"], ctx["user"]
    if info["mfa"] and info["aal"] != "aal2":
        return {"mfa_required": True, "factors": verified(user)}
    preferred = (user.get("user_metadata") or {}).get("preferred_handle")
    return {"user": {"id": str(user["id"]), "username": info["username"]},
            "preferred": preferred if isinstance(preferred, str) else "", "mfa": info["mfa"]}


@router.post("/session/username", dependencies=VERIFY_LIMIT)
def claim(data: Handle, request: Request, ctx=Depends(get_current_user)):
    uid = str(ctx["user"]["id"])
    handle = rpc("claim_handle", p_user=uid, p_handle=data.username)
    if handle != data.username:
        raise HTTPException(409, "username_taken")
    audit_event("auth.handle", request, user_id=uid, outcome="claimed")
    return {"success": True}


def require_recent(ctx):
    if not ctx["state"]["recent"]:
        raise HTTPException(403, "recent_login_required")


@router.post("/session/mfa/enroll", dependencies=VERIFY_LIMIT)
def enroll(ctx=Depends(get_current_user)):
    require_recent(ctx)
    if ctx["state"]["mfa"]:
        raise HTTPException(409, "mfa_enabled")
    for factor in ctx["user"].get("factors") or []:
        if factor["status"] == "unverified" and factor["factor_type"] == "totp":
            provider("/factors/" + str(UUID(str(factor["id"]))), token=ctx["token"], method="DELETE")
    data = provider("/factors", {"factor_type": "totp", "issuer": "VitaLab"}, ctx["token"])
    return {"factor_id": data["id"], "secret": data["totp"]["secret"]}


@router.post("/session/mfa/verify", dependencies=VERIFY_LIMIT)
def verify(data: Factor, request: Request, response: Response, ctx=Depends(get_current_user)):
    if not ctx["state"]["mfa"]:
        require_recent(ctx)
    result = challenge(ctx["token"], data.factor_id, data.code)
    audit_event("auth.mfa", request, user_id=str(ctx["user"]["id"]), outcome="verified")
    return set_session(response, result)


@router.get("/session/devices")
def devices(ctx=Depends(get_current_user)):
    return {"devices": rpc("devices", p_user=str(ctx["user"]["id"]), p_session=ctx["state"]["session_id"]),
            "mfa": ctx["state"]["mfa"]}


@router.post("/session/others", dependencies=VERIFY_LIMIT)
def others(request: Request, ctx=Depends(get_current_user)):
    require_recent(ctx)
    provider("/logout?scope=others", token=ctx["token"])
    audit_event("auth.devices", request, user_id=str(ctx["user"]["id"]), outcome="others_revoked")
    return {"success": True}


@router.post("/session/refresh", dependencies=[Depends(RateLimiter(20, 60))])
def refresh(request: Request, response: Response):
    refresh_token = request.cookies.get("refresh_token")
    if not refresh_token:
        raise HTTPException(401, "expired")
    try:
        data = provider("/token?grant_type=refresh_token", {"refresh_token": refresh_token})
    except HTTPException as exc:
        if exc.status_code == 400:
            raise HTTPException(401, "expired") from exc
        raise
    return set_session(response, data)


@router.post("/session/logout")
def logout(request: Request, response: Response):
    access = request.cookies.get("access_token")
    refresh_token = request.cookies.get("refresh_token")
    revoked = not (access or refresh_token)
    try:
        if access:
            try:
                provider("/logout?scope=local", token=access)
                revoked = True
            except HTTPException as exc:
                if exc.status_code != 400 or not refresh_token:
                    raise
        # A stale access cookie can outlive its JWT. Rotate only on rejection,
        # never retry a refresh token after an ambiguous network failure.
        if not revoked and refresh_token:
            access = provider("/token?grant_type=refresh_token", {"refresh_token": refresh_token})["access_token"]
            if not access:
                raise HTTPException(503, "auth_unavailable")
            provider("/logout?scope=local", token=access)
            revoked = True
    except (HTTPException, KeyError, TypeError):
        response.status_code = 503
    clear(response)
    audit_event("auth.logout", request, outcome="revoked" if revoked else "local_only")
    return {"success": revoked, "revoked": revoked}
