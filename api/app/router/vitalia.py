from copy import deepcopy

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app.core.token_authorization import tokenAuthorization, token_authorization
from app.services.game_transactions import game_transaction
from app.services.vitalia import play

router = APIRouter()


class Command(BaseModel):
    model_config = ConfigDict(extra="forbid")
    action: str = Field(max_length=16)
    value: str = Field(default="", max_length=24)
    revision: int | None = Field(default=None, ge=0)


@router.post("/vitalia")
def command(data: Command, token: tokenAuthorization = Depends(token_authorization)):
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
