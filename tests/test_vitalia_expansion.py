from pathlib import Path
from types import SimpleNamespace

import pytest

from api.app.services.vitalia import play


def fresh():
    s = dict(day="2026-12-14", active=1, coins=0, team=1, player={}, guild={},
             trained=False, pause=False, rest=True)
    play(s, "sync")
    return s


def test_bonds_tiers_and_sori_prerequisite():
    s = fresh()
    p = s["player"]
    # Legacy fields default cleanly on sync
    for key in ("bonds", "act2", "fruitSorted"):
        p.pop(key, None)
    play(s, "sync")
    assert p["bonds"] == {} and p["act2"] is False and p["fruitSorted"] == 0

    # Cannot bond before befriending / meeting milestone
    with pytest.raises(ValueError):
        play(s, "bond", "Hana:2")
    with pytest.raises(ValueError):
        play(s, "bond", "Sori:2")

    p.update(stage=20, activeDays=7, xp=1200)
    p["friends"]["Hana"] = 1
    p["fruitSorted"] = 3
    play(s, "bond", "Hana:2")
    assert p["bonds"]["Hana"] == 2 and p["wood"] == 2
    with pytest.raises(ValueError):
        play(s, "bond", "Hana:2")

    play(s, "bond", "Sori:2")
    assert p["bonds"]["Sori"] == 2

    # Tier 3 requires stage >= 40 or activeDays >= 14
    with pytest.raises(ValueError):
        play(s, "bond", "Hana:3")
    p["stage"] = 40
    res = play(s, "bond", "Hana:3")
    assert p["bonds"]["Hana"] == 3 and res["delta"] == 20
    with pytest.raises(ValueError):
        play(s, "bond", "Hana:3")


def test_act2_progression_memories_choices_and_prestige_preservation():
    s = fresh()
    p = s["player"]
    p.update(stage=50, xp=4900, energy=5, loot=[0, 1, 2, 3, 4], gear=4, rank=10,
             job="warrior", path="power", pet="ember", pets=["ember"],
             choices=["light"] * 5, bonds={"Hana": 3})

    play(s, "act2")
    assert p["act2"] is True
    with pytest.raises(ValueError):
        play(s, "act2")

    # Gather all 5 Act I memories -> chronicler trophy
    for i in range(5):
        play(s, "memory", str(i))
    assert "chronicler" in p["trophies"]

    # Play through Act II stages 51..80 including choices 5, 6, 7
    for _ in range(35):
        if p["stage"] >= 80:
            break
        p["energy"] = 5
        if p["stage"] % 10 == 4 and len(p["choices"]) == p["stage"] // 10:
            play(s, "choice", "listen")
        play(s, "fight", "story")
        if p["battle"]:
            assert play(s, "turn", "auto")["result"] == "win"

    assert p["stage"] == 80
    assert len(p["choices"]) == 8
    assert "dawn" in p["trophies"] and "hero" in p["trophies"]

    # Memories 5, 6, 7 also claimable
    for i in (5, 6, 7):
        play(s, "memory", str(i))
    assert len(p["memories"]) == 8

    # Prestige resets story/act2 but preserves bonds and memories
    p["xp"] = 5000
    play(s, "prestige")
    assert p["stage"] == 0 and p["act2"] is False and p["choices"] == []
    assert p["bonds"] == {"Hana": 3} and len(p["memories"]) == 8


def test_beacon_accepts_act2_fields(monkeypatch):
    monkeypatch.syspath_prepend(str(Path(__file__).resolve().parents[1] / "api"))
    from app.router import vitalia as router

    monkeypatch.setattr(router, "_nearby", {})
    monkeypatch.setattr(router, "game_transaction", lambda _, uid: dict(team=1))
    for room in ("field5", "field6", "field7"):
        res = router.nearby(router.Beacon(room=room, x=200, y=180), SimpleNamespace(user_id="u1"))
        assert res == []
