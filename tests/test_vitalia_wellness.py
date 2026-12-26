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


def test_retreat_and_loss_preserve_buffs_until_victory():
    s = world()
    p = s["player"]
    play(s, "quest", "check")
    play(s, "meal", "rice")
    p["compote"] = True
    assert p["packed"] == "rice" and p["compote"] and p["tonic"]

    # Retreat preserves all three buffs and energy
    play(s, "fight", "story")
    assert p["battle"]["hp"] == 149
    assert not p.get("packed") and not p.get("compote") and not p.get("tonic")
    play(s, "retreat")
    assert p["packed"] == "rice" and p["compote"] is True and p["tonic"] is True
    assert p["energy"] == 3

    # Loss via turn preserves all three buffs and energy
    p["stage"] = 49
    p["xp"] = 2000  # lv 21 so stage 50 is allowed
    play(s, "fight", "story")
    for _ in range(50):
        res = play(s, "turn", "attack")
        if res["result"] == "loss":
            break
    assert p["battle"] is None
    assert p["packed"] == "rice" and p["compote"] is True and p["tonic"] is True
    assert p["energy"] == 3

    # Loss via field replay preserves all three buffs
    play(s, "fight", "story")
    assert play(s, "field", "0" * 1200)["result"] == "loss"
    assert p["packed"] == "rice" and p["compote"] is True and p["tonic"] is True

    # Victory consumes all three buffs
    p["stage"] = 0
    play(s, "fight", "story")
    assert play(s, "turn", "auto")["result"] == "win"
    assert "packed" not in p and "compote" not in p and "tonic" not in p


def test_market_fruit_diversity_and_midnight_rollover():
    from api.app.services.vitalia_market import ANSWERS

    s = world()
    p = s["player"]
    # Each 3-card block offers apple, banana, and orange exactly once
    for block in range(4):
        seen = set()
        for _ in range(3):
            play(s, "drawFruit")
            card = p["stall"]["card"]
            fruit, answer = ANSWERS[card]
            assert fruit not in seen
            seen.add(fruit)
            play(s, "sortFruit", f"{card}:{answer}")
        assert seen == {"apple", "banana", "orange"}

    # Unanswered card is cleared on midnight rollover
    tomorrow(s)
    play(s, "drawFruit")
    assert p["stall"].get("card")
    tomorrow(s)
    assert "card" not in p["stall"] and p["stall"]["used"] == []


def test_guild_raid_allowed_post_boss_defeat():
    s = world()
    p, g = s["player"], s["guild"]
    # Defeat boss on day 1 with low hp remaining
    g.update(maximum=400, hp=10, victories=0, board={})
    play(s, "raid")
    assert g["hp"] == 0 and g["victories"] == 1
    assert p["alias"] in g["board"]
    tomorrow(s)

    # Same player can complete daily guild quest post-defeat with 0 boss damage
    before_xp, before_wood = p["xp"], p["wood"]
    play(s, "raid")
    assert "guild" in p["quests"]
    assert p["xp"] == before_xp + 10 and p["wood"] == before_wood + 2
    assert g["hp"] == 0 and g["victories"] == 1

    # A different player raiding post-defeat gets quest credit without empty board claim access
    other = dict(day=s["day"], active=1, coins=0, team=1, player={}, guild=g,
                 trained=False, pause=False, rest=True)
    play(other, "sync")
    play(other, "raid")
    assert "guild" in other["player"]["quests"]
    assert other["player"]["wood"] == 2
    assert other["player"]["alias"] not in g["board"]
    assert g["victories"] == 1
