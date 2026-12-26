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


@pytest.mark.parametrize("job", ["warrior", "guardian", "healer", "mage", "ranger"])
def test_all_classes_clear_act2_at_unlock_levels(job):
    s = fresh()
    p = s["player"]
    p.update(stage=50, xp=2500, energy=5, loot=[0, 1, 2, 3, 4], gear=4, rank=0,
             job=job, path="power", pet="ember", pets=["ember", "moss", "lumi", "astra", "clover"],
             choices=["light"] * 5, act2=True)
    for stage_target, lv in ((60, 26), (70, 31), (80, 36)):
        p["xp"] = max(p["xp"], (lv - 1) * 100)
        while p["stage"] < stage_target:
            p["energy"] = 5
            if p["stage"] % 10 == 4 and len(p["choices"]) == p["stage"] // 10:
                play(s, "choice", "light")
            before_wood = p["wood"]
            res = play(s, "fight", "story")
            if p["battle"]:
                win = play(s, "turn", "auto")
                assert win["result"] == "win", f"{job} lost stage {p['stage'] + 1} at lv {lv}"
                if p["stage"] in (58, 68, 78):
                    # Rescue fallback: +1 win wood +3 fallback wood, +10 fallback coins
                    assert p["wood"] == before_wood + 4
                    assert win["delta"] == 18
            else:
                assert res["result"] == "treasure"
        title = str(stage_target // 10)
        assert title in p["titles"] and p["title"] == title
    assert p["stage"] == 80 and {"6", "7", "8"}.issubset(p["titles"])


def test_act2_story_and_memory_gating_and_combat_rules():
    from api.app.services.vitalia import turn

    s = fresh()
    p = s["player"]
    p.update(stage=50, xp=2500, energy=5, loot=[0, 1, 2, 3, 4], gear=4,
             job="warrior", path="power", pet="ember", pets=["ember"], choices=["light"] * 5)
    # Stage 51 requires explicit act2 action
    with pytest.raises(ValueError):
        play(s, "fight", "story")
    # Memory 5 requires act2 or stage > 50
    with pytest.raises(ValueError):
        play(s, "memory", "5")
    play(s, "act2")
    assert p["act2"] is True
    play(s, "memory", "5")
    assert 5 in p["memories"]
    assert play(s, "fight", "story")["result"] == "fight"

    # Region 5: guardian skill should NOT trigger the shield cooldown reduction on cast turn
    p["job"] = "guardian"
    p["battle"] = dict(mode="story", stage=51, hp=200, enemy=500, maximum=500,
                       region=5, turn=1, cooldown=0, log=[],
                       stats=dict(hp=200, attack=20, defense=10, skill=20))
    turn(p, "skill")
    assert p["battle"]["cooldown"] == 3  # 4 -> 3 (no extra -1 from skill's guard)
    turn(p, "shield")
    assert p["battle"]["cooldown"] == 1  # 3 -> 2 (shield) -> 1 (end of turn)

    # Region 4: enemy rage (+10 incoming) and player bonus evaluate pre-damage consistently
    p["job"] = "warrior"
    p["battle"] = dict(mode="story", stage=41, hp=200, enemy=51, maximum=100,
                       region=4, turn=1, cooldown=0, log=[],
                       stats=dict(hp=200, attack=20, defense=10, skill=20))
    turn(p, "attack")
    # Pre-damage 51 > 50 -> NOT raged: hit=20, incoming=max(1, 11+41-10)=42 (no +10)
    assert p["battle"]["log"][-1] == [1, "attack", 20, 42]
    # Pre-damage 31 <= 50 -> raged: hit=20 + 20//2 = 30, incoming=42 + 10 = 52
    turn(p, "attack")
    assert p["battle"]["log"][-1] == [2, "attack", 30, 52]


def test_bond_via_active_days_malformed_inputs_and_sori_sort_flow():
    from api.app.services.vitalia_market import ANSWERS

    s = fresh()
    p = s["player"]
    # Malformed bond and errand inputs raise ValueError cleanly
    for bad in ("", "Hana", "Hana:", "Hana:1", "Hana:2:extra", "Unknown:2"):
        with pytest.raises(ValueError):
            play(s, "bond", bad)
    for bad in ("", "Hana", "Hana:accept:extra", "Hana:bad"):
        with pytest.raises(ValueError):
            play(s, "errand", bad)

    # Sort 3 fruits correctly via market flow, then bond Sori using activeDays=7
    for _ in range(3):
        play(s, "drawFruit")
        card = p["stall"]["card"]
        _, answer = ANSWERS[card]
        play(s, "sortFruit", f"{card}:{answer}")
    assert p["fruitSorted"] == 3
    p["activeDays"] = 7
    play(s, "bond", "Sori:2")
    assert p["bonds"]["Sori"] == 2 and p["friends"]["Sori"] == 1
    with pytest.raises(ValueError):
        play(s, "bond", "Sori:3")
    p["activeDays"] = 14
    assert play(s, "bond", "Sori:3")["delta"] == 20
    assert p["bonds"]["Sori"] == 3


def test_season_title_not_duplicated():
    s = fresh()
    p = s["player"]
    p["seasonDays"] = 12
    p["titles"] = [p["season"]]
    assert play(s, "season")["delta"] == 100
    assert p["titles"].count(p["season"]) == 1
