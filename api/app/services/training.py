"""One server-timed Kael workout per account. No client-supplied reward amounts."""
import json
import os
from secrets import token_hex
from threading import Lock
from time import time

from fastapi import HTTPException
from app.core.security import IS_PRODUCTION

_url = os.getenv("REDIS_URL", "").strip()
_redis = None
if _url:
    from redis import Redis
    _redis = Redis.from_url(_url, decode_responses=True, socket_timeout=2, socket_connect_timeout=2)
_local = {}
_lock = Lock()
TTL = 7200


def _update(state, exercise, duration, session_id, elapsed, now, finish):
    if not session_id and not finish and elapsed == 0:
        return dict(id=token_hex(16), exercise=exercise, last=now, seconds=0, budget=0)
    if (not state or state["id"] != session_id or state["exercise"] != exercise
            or now - state["last"] > TTL):
        raise HTTPException(409, "Phiên tập không còn hiệu lực. Hãy mở lại sân tập.")
    if finish:
        if state["seconds"] < duration:
            raise HTTPException(409, "Chưa đủ thời gian tập cùng Kael.")
        return state
    # A delayed or missing heartbeat cannot turn a long absence into workout time.
    # Keep fractional seconds to avoid accumulating rounding errors across requests.
    credit = max(0, min(15, now - state["last"]))
    # Allow one second of network jitter without minting time on repeated requests.
    budget = min(state["budget"] + credit, max(elapsed, state["seconds"]) + 1)
    seconds = min(duration, elapsed, budget)
    state.update(last=now, budget=budget, seconds=max(state["seconds"], seconds))
    return state


def training_progress(user_id, day, exercise, duration, session_id, elapsed=0, *, finish=False):
    key = f"fitbreak:kael:{user_id}:{day}"
    try:
        if not _redis and IS_PRODUCTION:
            raise HTTPException(503, "Chưa kết nối được đồng hồ tập.")
        with _redis.lock(key + ":lock", timeout=6, blocking_timeout=2) if _redis else _lock:
            now = time()
            if _redis:
                state = json.loads(_redis.get(key) or "null")
            else:
                state = _local.get(key)
            state = _update(state, exercise, duration, session_id, elapsed, now, finish)
            if not finish:
                if _redis:
                    _redis.set(key, json.dumps(state), ex=TTL)
                else:
                    _local[key] = state
            return {"session_id": state["id"], "duration": duration, "seconds": int(state["seconds"])}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(503, "Chưa đồng bộ được thời gian tập.") from exc
