from copy import deepcopy
from pathlib import Path
import sys
from types import SimpleNamespace

from fastapi import FastAPI
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "api"))
from app.router import vitalia


def test_server_owns_wallet_and_accepts_only_current_turn(monkeypatch):
    snapshot = dict(day="2026-12-14", team=1, active=1, player={}, guild={}, pr=0,
                    trained=False, pause=False, rest=True, coins=10, tag="test")

    def rpc(name, user_id, **params):
        assert name == "fitbreak_vitalia" and user_id == "alice"
        if not params:
            return deepcopy(snapshot)
        assert params["p_expected"] == snapshot["tag"]
        snapshot.update(player=params["p_player"], guild=params["p_guild"],
                        coins=snapshot["coins"] + params["p_delta"], pr=snapshot["pr"] + 1)
        return {"saved": True}

    app = FastAPI()
    app.include_router(vitalia.router)
    app.dependency_overrides[vitalia.token_authorization] = lambda: SimpleNamespace(user_id="alice")
    monkeypatch.setattr(vitalia, "game_transaction", rpc)
    client = TestClient(app)
    assert client.post("/vitalia", json={"action":"sync","coins":9999}).status_code == 422
    response = client.post("/vitalia", json={"action":"sync"}).json()
    assert response["revision"] == 1
    start = {"action":"fight","value":"story","revision":1}
    assert client.post("/vitalia", json=start).status_code == 200
    assert client.post("/vitalia", json=start).status_code == 409
    move = {"action":"turn","value":"auto","revision":2}
    result = client.post("/vitalia", json=move).json()
    assert result["result"] == "win" and result["coins"] == 18
    assert client.post("/vitalia", json=move).status_code == 409
    assert snapshot["coins"] == 18
