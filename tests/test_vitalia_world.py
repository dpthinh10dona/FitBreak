from types import SimpleNamespace

import pytest

from api.app.services.vitalia import play
from api.app.services.vitalia_field import ALPHABET


def fresh():
    state = dict(day="2026-12-14", team=1, active=1, player={}, guild={},
                 trained=False, pause=False, rest=True, coins=0)
    play(state, "sync")
    return state


def test_intro_rewards_once_and_replays_inputs():
    s = fresh()
    p = s["player"]
    with pytest.raises(ValueError):
        play(s, "lantern", "return")
    play(s, "lantern", "accept")
    play(s, "lantern", "sword")
    play(s, "fight", "story")
    for invalid in ("", "0", "!", "0"*1201):
        with pytest.raises(ValueError):
            play(s, "field", invalid)
    assert play(s, "field", ALPHABET[9] * 60)["delta"] == 8
    assert p["stage"] == 1 and p["lantern"] == 3
    assert play(s, "sync")["player"]["lantern"] == 3
    play(s, "lantern", "crystal")
    assert play(s, "lantern", "return")["delta"] == 25
    assert p["xp"] == 70
    with pytest.raises(ValueError):
        play(s, "lantern", "return")


def test_loss_refunds_and_retry_has_no_duplicate_award():
    s = fresh()
    play(s, "fight", "story")
    assert play(s, "field", "0"*1200)["result"] == "loss"
    assert s["player"]["stage"] == 0 and s["player"]["energy"] == 3
    with pytest.raises(ValueError):
        play(s, "field", ALPHABET[9]*100)


def test_upgrade_legacy_save_and_one_time_errands():
    s = fresh()
    p = s["player"]
    del p["lantern"], p["errands"], p["decor"]
    p.update(stage=10, xp=520, gear=1, loot=[0, 1])
    play(s, "lantern", "accept")
    play(s, "lantern", "sword")
    assert p["lantern"] == 3 and p["stage"] == 10
    with pytest.raises(ValueError):
        play(s, "sell", "1")
    for move in ("accept", "find", "return"):
        play(s, "errand", "Hana:" + move)
    assert p["friends"]["Hana"] == 1
    with pytest.raises(ValueError):
        play(s, "errand", "Hana:return")
    play(s, "memory", "1")
    for value in ("1", "2", "-1"):
        with pytest.raises(ValueError):
            play(s, "memory", value)
    play(s, "cook")
    assert p["energy"] == 4
    with pytest.raises(ValueError):
        play(s, "cook")
    p["wood"] = 8
    play(s, "forge", "2")
    assert 2 in p["loot"]
    play(s, "forge", "2")
    assert p["wood"] == 4 and 2 not in p["loot"]


def test_visibility_same_team_room_only_and_expiry(monkeypatch):
    from pathlib import Path
    monkeypatch.syspath_prepend(str(Path(__file__).resolve().parents[1] / 'api'))
    from app.router import vitalia as router
    now = [12]
    monkeypatch.setattr(router, "_nearby", {})
    monkeypatch.setattr(router, "monotonic", lambda: now[0])
    monkeypatch.setattr(router, "game_transaction",
                        lambda _, uid: dict(team=2 if uid == "c" else 1))

    def send(uid, room="village"):
        return router.nearby(router.Beacon(room=room, x=222, y=173),
                             SimpleNamespace(user_id=uid))

    assert send("a") == []
    assert send("c") == []
    assert send("b", "home") == []
    peer, = send("b")
    assert set(peer) == {"alias", "x", "y", "wave"}
    now[0] += 5
    assert send("a") == []
