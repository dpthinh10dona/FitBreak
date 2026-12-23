from datetime import date, timedelta

import pytest

from api.app.services.vitalia import play


def world(**kwargs):
    s = dict(day="2026-12-14", active=1, coins=0, team=1, player={}, guild={},
             trained=False, pause=False, rest=True)
    s.update(kwargs)
    play(s, "sync")
    return s


def tomorrow(s):
    s["day"] = (date.fromisoformat(s["day"]) + timedelta(days=1)).isoformat()
    play(s, "sync")


def test_market_daily_round_and_basket():
    from api.app.services.vitalia_market import ANSWERS
    from pathlib import Path

    s = world()
    p = s["player"]
    for i in range(12):
        play(s, "drawFruit")
        card = p["stall"]["card"]
        assert (Path(__file__).parents[1] / "frontend/public/vitalia/fruit" / (card + ".png")).is_file()
        assert card not in p["stall"]["used"]
        fruit, answer = ANSWERS[card]
        if not i:
            answer = "rotten" if answer == "fresh" else "fresh"
        before = p["basket"][fruit]
        play(s, "sortFruit", card + ":" + answer)
        assert p["basket"][fruit] == before + int(i > 0)
        with pytest.raises(ValueError):
            play(s, "sortFruit", card + ":" + answer)
    with pytest.raises(ValueError):
        play(s, "drawFruit")
    tomorrow(s)
    assert not p["stall"]["used"] and sum(p["basket"].values()) == 11
    play(s, "craft", "smoothie")
    assert p["energy"] == 4
    play(s, "craft", "compote")
    p["energy"] = 5
    for recipe in ("smoothie", "compote"):
        with pytest.raises(ValueError):
            play(s, "craft", recipe)
    assert sum(p["basket"].values()) == 7
    play(s, "fight", "story")
    assert p["battle"]["hp"] == 119 and not p.get("compote")


def test_duplicate_events_and_guild_privacy():
    s = world(trained=True, pause=True, rest=False)
    for _ in range(4):
        play(s, "quest", "focus")
        play(s, "sync")
    p, g = s["player"], s["guild"]
    assert (p["xp"], p["energy"], p["activeDays"], p["blooms"], p["wood"]) == (70, 5, 1, 1, 1)
    assert g["hp"] == 344 and g["spirit"] == 56
    assert g["board"] == {p["alias"]: {"warrior": 56}}
    play(s, "fight", "event")
    assert p["battle"]["stats"]["attack"] == 24
    assert p["battle"]["stats"]["defense"] == 5
    solo = world(trained=True, team=None)
    assert solo["guild"]["board"] == {}


def test_four_days_and_non_consecutive_history():
    s = world()
    p = s["player"]
    for _ in range(4):
        play(s, "quest", "plan")
        play(s, "quest", "plan")
        tomorrow(s)
    assert p["activeDays"] == 4 and p["gardenLight"] and p["wood"] == 4
    for _ in range(8):
        tomorrow(s)
    assert p["activeDays"] == 4 and len(p["journey"]) == 7
    assert not p["planDays"] and not s["guild"]["spirit"]


@pytest.mark.parametrize("dish", ["rice", "bread", "fruit", "greens", "soup"])
def test_gift_used_once_never_in_practice(dish):
    s = world()
    p = s["player"]
    play(s, "quest", "check")
    play(s, "meal", dish)
    play(s, "meal", "rice")
    assert p["recipes"] == [dish] and p["xp"] == 30
    play(s, "fight", "practice")
    play(s, "retreat")
    assert p["packed"] == dish and p["tonic"] and p["energy"] == 3
    play(s, "fight", "story")
    b = p["battle"]
    assert b["hp"] == 114 + 20 * (dish == "rice")
    assert b["stats"]["attack"] == 19 + 4 * (dish == "greens")
    assert b["stats"]["defense"] == 3 + 5 * (dish == "soup")
    assert p["energy"] == 2 + (dish == "bread")
    play(s, "turn", "auto")
    assert p["xp"] == 60 + 10 * (dish == "fruit")
    assert "packed" not in p and "tonic" not in p
    with pytest.raises(ValueError):
        play(s, "meal", "other")


def test_practice_never_generates_currency_or_energy():
    s = world()
    p = s["player"]
    p["energy"] = 0
    play(s, "fight", "practice")
    with pytest.raises(ValueError):
        play(s, "turn", "auto")
    play(s, "retreat")
    assert not p["energy"]
    play(s, "fight", "practice")
    result = play(s, "field", "9" * 100)
    assert not p["energy"]
    play(s, "fight", "practice")
    assert play(s, "field", "0" * 1200)["result"] == "practice"
    assert result["result"] == "practice" and result["delta"] == 0
    assert not any(p[k] for k in ("wins", "wood", "stage", "energy", "xp"))
    assert p["battle"] is None
