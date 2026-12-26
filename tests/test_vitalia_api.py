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

    # A pre-village save must pick up the new fields on sync.
    for key in ("lantern", "decor"):
        snapshot["player"].pop(key, None)
    saved = client.post("/vitalia", json={"action": "sync"}).json()
    assert saved["player"]["lantern"] == saved["player"]["decor"] == 0
    snapshot["player"].update(lantern=0, decor=None, friends=None, errands=None, memories=None)
    saved = client.post("/vitalia", json={"action": "sync"}).json()
    assert saved["player"]["decor"] == 0
    assert saved["player"]["friends"] == saved["player"]["errands"] == {}
    assert saved["player"]["memories"] == []
    for action, value in [("lantern", "accept"), ("decorate", "2"), ("decorate", "0")]:
        cmd = {"action": action, "value": value, "revision": saved["revision"]}
        response = client.post("/vitalia", json=cmd)
        assert response.status_code == 200
        saved = response.json()
        assert saved["player"]["lantern"] == 1
        if action == "decorate":
            assert saved["player"]["decor"] == int(value)
    assert client.post("/vitalia", json={**cmd, "revision": saved["revision"], "value": "3"}).status_code == 422
    assert client.post("/vitalia", json={"action": "sync"}).json()["player"] == saved["player"]


def test_legacy_null_fields_and_malformed_errand(monkeypatch):
    snapshot = dict(
        day="2026-12-14", team=1, active=1, pr=0, coins=0, tag="t0",
        trained=False, pause=False, rest=True,
        player=dict(
            xp=0, stage=0, pet="", pets=[], job="", path="", gear=0, rank=0,
            loot=[0], wins=0, prestige=0, trip="", battle=None, trophies=[], skin=0,
            alias="abcd", wood=0, titles=[], title="", legendary=False,
            choices=None, basket=None, activeDays=None, blooms=None,
            recipes=None, planDays=None, grew=None, sent=None, gardenLight=None,
            bonds=None, act2=None, fruitSorted=None,
        ),
        guild=dict(week="2026-12-14", spirit=0, hp=0, maximum=0, board={},
                   boss=0, village=None, victories=0),
    )

    def rpc(name, user_id, **params):
        if not params:
            return deepcopy(snapshot)
        snapshot.update(player=params["p_player"], guild=params["p_guild"],
                        coins=snapshot["coins"] + params["p_delta"], pr=snapshot["pr"] + 1)
        return {"saved": True}

    app = FastAPI()
    app.include_router(vitalia.router)
    app.dependency_overrides[vitalia.token_authorization] = lambda: SimpleNamespace(user_id="legacy")
    monkeypatch.setattr(vitalia, "game_transaction", rpc)
    client = TestClient(app)

    saved = client.post("/vitalia", json={"action": "sync"}).json()
    p = saved["player"]
    assert p["choices"] == [] and p["recipes"] == [] and p["planDays"] == [] and p["sent"] == []
    assert p["activeDays"] == 0 and p["blooms"] == 0
    assert p["grew"] is False and p["gardenLight"] is False
    assert p["basket"] == {"apple": 0, "banana": 0, "orange": 0}
    assert saved["guild"]["village"]["tree"] == 0

    # Must not HTTP 500 when entering story fight or checking malformed errand
    res = client.post("/vitalia", json={"action": "fight", "value": "story", "revision": saved["revision"]})
    assert res.status_code == 200
    rev = res.json()["revision"]
    bad_errand = client.post("/vitalia", json={"action": "errand", "value": "Hana:accept:extra", "revision": rev})
    assert bad_errand.status_code == 422

    # Also guard week rollover when guild.village is explicitly None
    snapshot["guild"]["week"] = "2026-12-07"
    snapshot["guild"]["village"] = None
    rolled = client.post("/vitalia", json={"action": "sync"}).json()
    assert rolled["guild"]["village"]["hall"] == 0
