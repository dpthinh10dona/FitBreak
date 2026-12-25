"""PII-safe structured audit events."""

from __future__ import annotations

import hmac
import json
import logging
import os
from datetime import datetime, timezone

from fastapi import Request

logger = logging.getLogger("fitbreak.audit")
_process_key = os.urandom(32).hex()


def configure_audit():
    # Ship only structured events. SDK messages can contain query parameters
    # and provider exceptions may include request payloads.
    logger.handlers[:] = [logging.StreamHandler()]
    logger.setLevel(logging.INFO)
    logger.propagate = False
    root = logging.getLogger()
    root.handlers[:] = [logging.StreamHandler()]
    root.handlers[0].setFormatter(SafeFormatter())


class SafeFormatter(logging.Formatter):
    """Keep diagnostic location but discard untrusted messages and tracebacks."""
    def format(self, record):
        return f"{record.levelname} {record.module}:{record.lineno}"


def _opaque(value: str | None) -> str | None:
    if not value:
        return None
    key = os.getenv("AUDIT_HMAC_KEY") or _process_key
    return hmac.digest(key.encode(), ("audit:" + value.strip().lower()).encode(), "sha256").hex()[:24]


def audit_event(event: str, request: Request, *, user_id: str | None = None, outcome: str) -> None:
    # Never log passwords, JWTs, raw email addresses or request bodies.
    logger.info(json.dumps({
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "event": event,
        "outcome": outcome,
        "user_ref": _opaque(user_id),
        "ip": request.client.host if request.client else "unknown",
        "request_id": getattr(request.state, "request_id", None),
    }, ensure_ascii=False))

