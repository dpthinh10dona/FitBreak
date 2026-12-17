from datetime import date, timedelta

import pytest

from api.app.services.vitalia import play


def snapshot():
    return dict(player={}, guild={}, day="2026-12-14", coins=0, team=1, active=1,
                rest=True, trained=False, pause=False)


def advance(s):
    s["day"] = (date.fromisoformat(s["day"]) + timedelta(days=1)).isoformat()
    play(s, "sync")


def test_plan_and_rest_have_equal_xp():
    a, b = snapshot(), snapshot()
    b.update(rest=False, trained=True)
    for _ in range(2):
        play(a, "quest", "plan")
        play(b, "sync")
    assert a["player"]["xp"] == b["player"]["xp"] == 50
    b.update(trained=False)
    advance(b)
    with pytest.raises(ValueError):
        play(b, "quest", "plan")


def test_daily_weekly_and_season():
    s = snapshot()
    for _ in range(12):
        for key in ("check", "meal", "focus", "plan"):
            play(s, "quest", key)
        assert play(s, "chest")["delta"] == 15
        with pytest.raises(ValueError):
            play(s, "chest")
        if len(s["player"]["days"]) == 4:
            assert play(s, "weekly")["delta"] == 50
        advance(s)
    assert play(s, "season")["delta"] == 100
    with pytest.raises(ValueError):
        play(s, "season")


def test_raid_and_village():
    s = snapshot()
    for _ in range(5):
        play(s, "raid")
        with pytest.raises(ValueError):
            play(s, "raid")
        advance(s)
    assert s["guild"]["hp"] == 0
    assert play(s, "claim")["delta"] == 40
    with pytest.raises(ValueError):
        play(s, "claim")
    play(s, "build", "tree")
    assert s["guild"]["village"]["tree"] == 1
    with pytest.raises(ValueError):
        play(s, "build", "tree")
    for _ in range(2):
        advance(s)
    assert not s["guild"]["board"]
    assert s["guild"]["village"]["tree"] == 1


@pytest.mark.parametrize("job", ["warrior","guardian","mage","ranger","healer"])
def test_full_story(job):
    s = snapshot()
    p = s["player"]
    for _ in range(65):
        for key in ("check", "plan", "meal", "focus"):
            result = play(s, "quest", key)
        if result["level"] >= 5:
            play(s, "job", job)
        for _ in range(5):
            if p["stage"] == 50:
                break
            if result["level"] < p["stage"] // 10 * 5 + 1:
                break
            if p["stage"] % 10 == 4 and len(p["choices"]) == p["stage"]//10:
                play(s, "choice", "light")
            play(s, "gear", str(max(p["loot"])))
            play(s, "fight", "story")
            if p["battle"]:
                play(s, "turn", "auto")
        advance(s)
    assert p["stage"] == 50 and len(p["pets"]) == 5
    for mode in ("dungeon","event","legend"):
        play(s, "fight", mode)
        assert play(s, "turn", "auto")["result"] == "win"
    advance(s)
    play(s, "prestige")
    assert p["stage"] == 0 and not p["choices"] and p["prestige"] == 1


def test_combat_and_shop():
    s = snapshot()
    play(s, "fight", "story")
    with pytest.raises(ValueError):
        play(s, "turn", "skill")
    play(s, "turn", "shield")
    play(s, "retreat")
    assert s["player"]["energy"] == 3
    s["coins"] = 500
    assert play(s, "buy", "4")["delta"] == -320
    with pytest.raises(ValueError):
        play(s, "buy", "4")
    with pytest.raises(ValueError):
        play(s, "quest", "guild")
