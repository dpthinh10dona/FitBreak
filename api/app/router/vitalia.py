from copy import deepcopy
from threading import Lock
from time import monotonic
from secrets import token_hex

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app.core.token_authorization import tokenAuthorization, token_authorization
from app.services.game_transactions import game_transaction
from app.services.vitalia import build_rankings, level, play, power_score, refresh

router = APIRouter()


class Command(BaseModel):
    model_config = ConfigDict(extra="forbid")
    action: str = Field(max_length=16)
    value: str = Field(default="", max_length=1200)
    revision: int | None = Field(default=None, ge=0)


@router.post("/vitalia")
def command(data: Command, token: tokenAuthorization = Depends(token_authorization)):
    if data.action != "field" and len(data.value) > 24:
        raise HTTPException(422)
    snapshot = game_transaction("fitbreak_vitalia", token.user_id)
    if data.action not in ("sync", "quest") and data.revision != snapshot["pr"]:
        raise HTTPException(409, "Hãy đồng bộ lại hành trình.")
    state = deepcopy(snapshot)
    try:
        response = play(state, data.action, data.value)
    except ValueError as exc:
        raise HTTPException(422, "Chưa đủ điều kiện cho hành động này.") from exc
    changed = state != snapshot or response["delta"] != 0
    if changed:
        game_transaction("fitbreak_vitalia", token.user_id, p_expected=snapshot["tag"],
                         p_player=state["player"], p_guild=state["guild"], p_delta=response["delta"])
    return {**response, "revision": snapshot["pr"] + int(changed)}


def _load_guilds():
    from app.core.database import service_client
    res = service_client().table("vitalia_guilds").select("team,state").limit(100).execute()
    return getattr(res, "data", None) or []


@router.get("/vitalia/rankings")
def rankings(token: tokenAuthorization = Depends(token_authorization)):
    snapshot = game_transaction("fitbreak_vitalia", token.user_id)
    state = deepcopy(snapshot)
    refresh(state)
    p, g = state["player"], state["guild"]
    my_team = state.get("team")
    my_alias = p["alias"]
    my_power = power_score(p, g["village"])
    fallback_entry = None
    if my_team is not None:
        fallback_g = deepcopy(g)
        fallback_roster = fallback_g.get("roster") if isinstance(fallback_g.get("roster"), dict) else {}
        fallback_roster[my_alias] = {
            "power": my_power,
            "level": level(p),
            "job": p["job"],
            "weapon": p["weapon"],
            "stage": p["stage"],
            "bestStreak": p["bestStreak"],
        }
        fallback_g["roster"] = fallback_roster
        fallback_entry = {"team": my_team, "state": fallback_g}
    try:
        rows = _load_guilds()
    except Exception:
        rows = None
    if rows is None:
        rows = [fallback_entry] if fallback_entry is not None else []
    elif fallback_entry is not None and my_team not in {row.get("team") for row in rows if isinstance(row, dict)}:
        rows = [*rows, fallback_entry]
    return build_rankings(rows, my_team, p, fallback_entry["state"] if fallback_entry else g, my_power)


class Beacon(BaseModel):
    model_config = ConfigDict(extra="forbid")
    room: str = Field(pattern=r"^(village|home|forge|library|guild|care|food|shop|market|garden|field[0-7])$")
    x: int = Field(ge=0, le=640)
    y: int = Field(ge=0, le=360)
    wave: bool = False


# Voluntary, short-lived position sharing. No profile or game state is broadcast.
_nearby = {}
_lock = Lock()


@router.post("/vitalia/nearby")
def nearby(point: Beacon, token: tokenAuthorization = Depends(token_authorization)):
    uid = token.user_id
    now = monotonic()
    with _lock:
        cached = _nearby.get(uid)
    if not cached or now >= cached[1]:
        team = game_transaction("fitbreak_vitalia", uid)["team"]
        if team is None:
            raise HTTPException(403)
        cached = (team, now + 12, token_hex(3))
    with _lock:
        for key in list(_nearby):
            if _nearby[key][3] <= now:
                del _nearby[key]
        _nearby[uid] = (*cached[:3], now + 4, point)
        return [{"alias": alias, "x": pos.x, "y": pos.y, "wave": pos.wave}
                for key, (team, until, alias, _, pos) in _nearby.items()
                if key != uid and team == cached[0] and until > now and pos.room == point.room][:16]
