"""Production security configuration and HTTP middleware for FitBreak."""

from __future__ import annotations

import asyncio
import secrets
import logging
import os
from uuid import uuid4

from fastapi import Request, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse, RedirectResponse

from app.core.audit import audit_event

logger = logging.getLogger(__name__)


def env_flag(name: str, default: bool = False) -> bool:
    return os.getenv(name, str(default)).strip().lower() in {"1", "true", "yes", "on"}


def csv_env(name: str, default: str = "") -> list[str]:
    return [value.strip().rstrip("/") for value in os.getenv(name, default).split(",") if value.strip()]


IS_PRODUCTION = os.getenv("APP_ENV", "development").lower() == "production"
ALLOWED_ORIGINS = csv_env(
    "ALLOWED_ORIGINS",
    "" if IS_PRODUCTION else "http://localhost:5173,http://127.0.0.1:5173",
)
ALLOWED_HOSTS = csv_env("ALLOWED_HOSTS", "localhost,127.0.0.1,testserver")

# Render cung cấp hostname public qua biến này. Tự thêm hostname giúp service
# không tự chặn chính domain của nó bằng TrustedHostMiddleware khi biến
# ALLOWED_HOSTS chưa được cấu hình trên dashboard.
render_hostname = os.getenv("RENDER_EXTERNAL_HOSTNAME", "").strip().lower()
if render_hostname and render_hostname not in ALLOWED_HOSTS:
    ALLOWED_HOSTS.append(render_hostname)

# Cho phép khai báo URL frontend production bằng một biến riêng, dễ cấu hình
# trên Render và tránh phải dùng wildcard CORS khi gửi cookie xác thực.
frontend_url = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
if frontend_url and frontend_url not in ALLOWED_ORIGINS:
    ALLOWED_ORIGINS.append(frontend_url)

MAX_REQUEST_BYTES = int(os.getenv("MAX_REQUEST_BYTES", str(10 * 1024 * 1024)))


def _origin_allowed(origin: str) -> bool:
    return origin.rstrip("/") in ALLOWED_ORIGINS


class SecurityMiddleware(BaseHTTPMiddleware):
    """Apply HTTPS policy, request limits, CSRF origin checks and security headers."""

    async def dispatch(self, request: Request, call_next):
        request.state.request_id = uuid4().hex
        response = await self._process(request, call_next)
        route = getattr(request.scope.get("route"), "name", "unknown")
        if (response.status_code >= 400 or request.method not in {"GET", "HEAD", "OPTIONS"}
                or route in {"export_user_data", "get_knowledge_statistics", "devices", "health_check"}):
            method = request.method if request.method in {"GET", "POST", "PUT", "PATCH", "DELETE"} else "OTHER"
            audit_event(f"http.{method}.{route}", request,
                        user_id=getattr(request.state, "audit_user", None),
                        outcome=str(response.status_code))
        return self._headers(response, request)

    async def _process(self, request, call_next):
        request_id = request.state.request_id
        is_https = request.url.scheme == "https"

        if ((IS_PRODUCTION or env_flag("FORCE_HTTPS")) and not is_https
                and request.url.path not in {"/ready", "/health", "/ping"}):
            https_url = request.url.replace(scheme="https")
            return RedirectResponse(str(https_url), status_code=status.HTTP_308_PERMANENT_REDIRECT)

        content_length = request.headers.get("content-length")
        if content_length:
            try:
                if int(content_length) > MAX_REQUEST_BYTES:
                    return JSONResponse(status_code=413, content={"detail": "Request quá lớn."})
            except ValueError:
                return JSONResponse(status_code=400, content={"detail": "Content-Length không hợp lệ."})

        if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
            # Browser mutations (including login) need both an allowed origin and
            # an unpredictable double-submit nonce. No ambient bearer fallback.
            if (request.cookies.get("access_token") or request.url.path.startswith(
                    ("/session/", "/auth/", "/login", "/logout", "/register"))):
                nonce = request.cookies.get("fb_csrf", "")
                supplied = request.headers.get("x-csrf-token", "")
                if (not _origin_allowed(request.headers.get("origin", ""))
                        or len(nonce) < 32 or not secrets.compare_digest(nonce.encode(), supplied.encode())):
                    return JSONResponse(status_code=403, content={"detail": "csrf"},
                                        headers={"Cache-Control": "no-store"})

        try:
            response = await call_next(request)
        except Exception as exc:
            if not IS_PRODUCTION:
                raise
            route = getattr(request.scope.get("route"), "name", "unknown")
            logger.error("Unhandled request %s route=%s error=%s", request_id, route, type(exc).__name__)
            response = JSONResponse(status_code=500, content={
                "detail": "Hệ thống gặp lỗi nội bộ. Vui lòng thử lại sau.",
                "request_id": request_id,
            })
        return response

    @staticmethod
    def _headers(response, request):
        response.headers["X-Request-ID"] = request.state.request_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; base-uri 'self'; frame-ancestors 'none'; "
            "object-src 'none'; form-action 'self'; script-src 'self'; "
            "style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; "
            "font-src 'self' data:; connect-src 'self' https: http://localhost:* ws://localhost:*"
        )
        if IS_PRODUCTION:
            response.headers["Content-Security-Policy"] = (
                "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
            )
        is_personal = (
            "authorization" in request.headers or "access_token" in request.cookies
            or request.url.path.startswith(("/auth/", "/login", "/logout", "/register", "/session", "/profiles", "/api/privacy", "/user-schedules"))
        )
        response.headers["Cache-Control"] = "no-store" if is_personal else response.headers.get("Cache-Control", "no-cache")
        if request.url.scheme == "https" or IS_PRODUCTION:
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response


class RequestBodyLimitMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["method"] not in {"POST", "PUT", "PATCH", "DELETE"}:
            await self.app(scope, receive, send)
            return

        chunks = []
        size = 0
        deadline = asyncio.get_running_loop().time() + 20
        while True:
            try:
                async with asyncio.timeout_at(deadline):
                    message = await receive()
            except TimeoutError:
                response = JSONResponse(status_code=408, content={"detail": "Gửi dữ liệu quá thời gian."})
                await response(scope, receive, send)
                return
            if message["type"] == "http.disconnect":
                return
            body = message.get("body", b"")
            size += len(body)
            if size > MAX_REQUEST_BYTES:
                response = JSONResponse(status_code=413, content={"detail": "Request quá lớn."})
                await response(scope, receive, send)
                return
            if body:
                chunks.append(body)
            if not message.get("more_body", False):
                break

        pending = iter(chunks or [b""])
        remaining = max(1, len(chunks))

        async def replay():
            nonlocal remaining
            if remaining:
                remaining -= 1
                return {"type": "http.request", "body": next(pending), "more_body": remaining > 0}
            return await receive()

        await self.app(scope, replay, send)
