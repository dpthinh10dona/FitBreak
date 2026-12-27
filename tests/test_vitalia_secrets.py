from copy import deepcopy
from datetime import date, timedelta
from pathlib import Path
import sys
from types import SimpleNamespace

from fastapi import FastAPI
from fastapi.testclient import TestClient
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "api"))
from api.app.services.vitalia import (
    SECRETS,
    WEAPONS,
    guild_power,
    level,
    play,
    power_score,
    stats,
)
from app.router import vitalia


def snapshot(**overrides):
    base = dict(player={}, guild={}, day="2026-12-14", coins=0, team=1, active=1,
                rest=True, trained=False, pause=False)
    base.update(overrides)
    return base


def advance(s, days=1):
    s["day"] = (date.fromisoformat(s["day"]) + timedelta(days=days)).isoformat()
    return play(s, "sync")


def test_wellness_streak_progression_reset_and_best():
    s = snapshot()
    p = s["player"]
    play(s, "quest", "plan")
    assert p["streak"] == 1 and p["bestStreak"] == 1 and p["lastPlanDay"] == "2026-12-14"

    # Calling plan again on the same day is a no-op
    play(s, "quest", "plan")
    assert p["streak"] == 1 and p["bestStreak"] == 1

    # Consecutive day via trained=True
    s.update(trained=True, rest=False)
    advance(s)
    assert p["streak"] == 2 and p["bestStreak"] == 2 and p["lastPlanDay"] == "2026-12-15"

    # Third consecutive day via rest plan
    s.update(trained=False, rest=True)
    advance(s)
    play(s, "quest", "plan")
    assert p["streak"] == 3 and p["bestStreak"] == 3

    # Skip a day -> streak resets to 1, bestStreak stays 3
    advance(s, days=2)
    play(s, "quest", "plan")
    assert p["streak"] == 1 and p["bestStreak"] == 3 and p["lastPlanDay"] == "2026-12-18"


def _meet_secret_cond(p, sec_id):
    if sec_id == "sec_root":
        p.update(bestStreak=3, blooms=3)
    elif sec_id == "sec_glass":
        p.update(blooms=10, activeDays=5, memories=[0, 1, 2])
    elif sec_id == "sec_river":
        p.update(
            recipes=["rice", "soup", "bread", "greens", "fruit"],
            fruitSorted=24,
            sideQuests={"spring_stones": 5, "firefly_jar": 5, "drought_soup": 5},
        )
    elif sec_id == "sec_ember":
        p.update(bestStreak=7, activeDays=14, stage=50)


@pytest.mark.parametrize("sec_id", list(SECRETS.keys()))
def test_secret_found_then_unlocked_and_rejected_reclaims(sec_id):
    s = snapshot()
    p = s["player"]
    play(s, "sync")

    # First discovery before condition met -> found (+20 XP)
    xp0 = p["xp"]
    play(s, "secret", sec_id)
    assert p["secrets"][sec_id] == "found"
    assert p["xp"] == xp0 + 20

    # Re-claiming while found & unmet raises ValueError
    with pytest.raises(ValueError):
        play(s, "secret", sec_id)

    # Meet condition -> unlock (+25 XP)
    _meet_secret_cond(p, sec_id)
    xp1 = p["xp"]
    play(s, "secret", sec_id)
    assert p["secrets"][sec_id] == "unlocked"
    assert p["xp"] == xp1 + 25

    # Already unlocked -> rejected
    with pytest.raises(ValueError):
        play(s, "secret", sec_id)


@pytest.mark.parametrize("sec_id", list(SECRETS.keys()))
def test_secret_direct_unlock(sec_id):
    s = snapshot()
    p = s["player"]
    play(s, "sync")
    _meet_secret_cond(p, sec_id)
    xp0 = p["xp"]
    play(s, "secret", sec_id)
    assert p["secrets"][sec_id] == "unlocked"
    assert p["xp"] == xp0 + 45

    with pytest.raises(ValueError):
        play(s, "secret", "not_a_secret")


def test_secret_weapons_gates_costs_stats_equip_trophy_and_prestige():
    expected = {
        "heartwood_blade": ("sec_root", 420, 12, dict(atk=12, def_=4, skl=10, hp=0)),
        "stillmind_staff": ("sec_glass", 520, 16, dict(atk=10, def_=0, skl=18, hp=25)),
        "dewdrop_bow": ("sec_river", 480, 14, dict(atk=16, def_=0, skl=12, hp=0)),
        "dawnbreaker": ("sec_ember", 680, 20, dict(atk=20, def_=8, skl=18, hp=35)),
    }
    s = snapshot(coins=3000)
    p = s["player"]
    play(s, "sync")
    p["xp"] = 4900  # level 50 for prestige test later
    p["wood"] = 100

    # Cannot buy without discovering/unlocking secret
    with pytest.raises(ValueError):
        play(s, "buyWeapon", "heartwood_blade")

    # Test auto-promote from found -> unlocked on buyWeapon, plus insufficient coin/wood guard
    play(s, "secret", "sec_root")
    assert p["secrets"]["sec_root"] == "found"
    with pytest.raises(ValueError):
        play(s, "buyWeapon", "heartwood_blade")

    _meet_secret_cond(p, "sec_root")
    saved_coins, saved_wood = s["coins"], p["wood"]
    s["coins"] = 419
    with pytest.raises(ValueError):
        play(s, "buyWeapon", "heartwood_blade")
    assert p["secrets"]["sec_root"] == "found"  # no mutation on failed buy
    s["coins"] = saved_coins
    p["wood"] = 11
    with pytest.raises(ValueError):
        play(s, "buyWeapon", "heartwood_blade")
    assert p["secrets"]["sec_root"] == "found"
    p["wood"] = saved_wood

    base_stats = stats(p, s["guild"]["village"])

    for weapon_id, (sec_id, cost_coins, cost_wood, bonuses) in expected.items():
        if sec_id != "sec_root":
            _meet_secret_cond(p, sec_id)
            play(s, "secret", sec_id)
        coins_before, wood_before = s["coins"], p["wood"]
        res = play(s, "buyWeapon", weapon_id)
        s["coins"] = res["coins"]
        assert p["secrets"][sec_id] == "unlocked"
        assert res["delta"] == -cost_coins
        assert p["wood"] == wood_before - cost_wood
        assert s["coins"] == coins_before - cost_coins
        assert weapon_id in p["weapons"]
        assert p["weapon"] == weapon_id
        assert "secret_keeper" in p["trophies"]

        equipped = res["stats"]
        assert equipped["attack"] == base_stats["attack"] + bonuses["atk"]
        assert equipped["defense"] == base_stats["defense"] + bonuses["def_"]
        assert equipped["skill"] == base_stats["skill"] + bonuses["skl"]
        assert equipped["hp"] == base_stats["hp"] + bonuses["hp"]

        # Duplicate buy fails
        with pytest.raises(ValueError):
            play(s, "buyWeapon", weapon_id)

    # Unequip restores exact base stats
    res = play(s, "weapon", "")
    assert p["weapon"] == ""
    assert res["stats"] == base_stats

    # Re-equip owned weapon works; unowned fails
    play(s, "weapon", "dawnbreaker")
    assert p["weapon"] == "dawnbreaker"
    with pytest.raises(ValueError):
        play(s, "weapon", "fake_weapon")

    # Equip/buy disallowed during battle
    play(s, "fight", "practice")
    with pytest.raises(ValueError):
        play(s, "weapon", "")
    play(s, "retreat")

    # Prestige preserves streak, bestStreak, lastPlanDay, secrets, weapons, weapon
    p.update(streak=5, lastPlanDay="2026-12-14", stage=50)
    play(s, "prestige")
    assert p["prestige"] == 1 and p["stage"] == 0 and p["xp"] == 0
    assert p["streak"] == 5 and p["bestStreak"] == 7 and p["lastPlanDay"] == "2026-12-14"
    assert set(p["secrets"].keys()) == set(SECRETS.keys())
    assert set(p["weapons"]) == set(WEAPONS.keys())
    assert p["weapon"] == "dawnbreaker"


def test_weapon_wellness_gate_boundaries():
    s = snapshot()
    p = s["player"]
    play(s, "sync")

    # One short of each gate must stay "found"
    p.update(bestStreak=2, blooms=3)
    play(s, "secret", "sec_root")
    assert p["secrets"]["sec_root"] == "found"

    p.update(blooms=10, activeDays=5, memories=[0, 1])
    play(s, "secret", "sec_glass")
    assert p["secrets"]["sec_glass"] == "found"

    p.update(recipes=["rice", "soup", "bread", "greens", "fruit"], fruitSorted=23,
             sideQuests={"spring_stones": 5, "firefly_jar": 5, "drought_soup": 5})
    play(s, "secret", "sec_river")
    assert p["secrets"]["sec_river"] == "found"

    p.update(bestStreak=7, activeDays=14, stage=49)
    play(s, "secret", "sec_ember")
    assert p["secrets"]["sec_ember"] == "found"


def test_power_score_guild_power_roster_cap_and_privacy():
    s = snapshot(team=7)
    p, g = s["player"], s["guild"]
    res = play(s, "sync")
    st = stats(p, g["village"])
    expected_pw = (
        st["hp"] + st["attack"] * 6 + st["defense"] * 8 + st["skill"] * 5
        + len(p["weapons"]) * 40 + p["prestige"] * 60
    )
    assert power_score(p, g["village"]) == expected_pw
    assert res["power"] == expected_pw

    # Roster entry is strictly anonymous and has exact fields
    entry = g["roster"][p["alias"]]
    assert set(entry.keys()) == {"power", "level", "job", "weapon", "stage", "bestStreak"}
    assert entry["power"] == expected_pw and entry["level"] == level(p)

    # Roster survives week rollover
    g["roster"]["oldhero1"] = {"power": 500, "level": 12, "job": "mage", "weapon": "", "stage": 15, "bestStreak": 2}
    advance(s, days=7)
    assert "oldhero1" in g["roster"] and p["alias"] in g["roster"]

    # Roster caps to top 32 by power descending
    for i in range(40):
        g["roster"][f"h{i:02d}"] = {
            "power": 100 + i * 10, "level": 10, "job": "warrior",
            "weapon": "", "stage": i, "bestStreak": 1,
        }
    play(s, "sync")
    assert len(g["roster"]) == 32
    powers = [m["power"] for m in g["roster"].values()]
    assert min(powers) >= 180  # lowest 8 entries evicted

    # Solo player (team=None) does not populate roster
    solo = snapshot(team=None)
    play(solo, "sync")
    assert solo["guild"]["roster"] == {}

    # guild_power formula
    g["village"] = {"hall": 2, "forge": 1, "tree": 3, "market": 0, "monument": 1}
    g["victories"] = 3
    expected_gp = sum(powers) + sum(g["village"].values()) * 40 + 3 * 120
    assert guild_power(g) == expected_gp


def test_legacy_none_guards_for_secrets_and_roster():
    s = snapshot(
        player=dict(
            xp=0, stage=0, pet="", pets=[], job="", path="", gear=0, rank=0,
            loot=[0], wins=0, prestige=0, trip="", battle=None, trophies=[], skin=0,
            alias="legacy1", wood=0, titles=[], title="", legendary=False,
            streak=None, bestStreak=None, lastPlanDay=None,
            secrets=None, weapons=None, weapon=None,
        ),
        guild=dict(
            week="2026-12-14", spirit=0, hp=0, maximum=0, board={},
            boss=0, village=None, roster=None, victories=0,
        ),
    )
    res = play(s, "sync")
    p, g = res["player"], res["guild"]
    assert p["streak"] == 0 and p["bestStreak"] == 0 and p["lastPlanDay"] == ""
    assert p["secrets"] == {} and p["weapons"] == [] and p["weapon"] == ""
    assert "legacy1" in g["roster"]

    # Empty-string or None secret entry from older saves can still be recorded (+20 XP)
    p["secrets"]["sec_glass"] = ""
    xp0 = p["xp"]
    play(s, "secret", "sec_glass")
    assert p["secrets"]["sec_glass"] == "found"
    assert p["xp"] == xp0 + 20

    # Week rollover with roster=None
    s["guild"]["week"] = "2026-12-07"
    s["guild"]["roster"] = None
    res2 = play(s, "sync")
    assert "legacy1" in res2["guild"]["roster"]


def test_rankings_endpoint_db_backed_and_fallback(monkeypatch):
    player_snap = dict(
        day="2026-12-14", team=1, active=1, pr=3, coins=100, tag="t1",
        trained=False, pause=False, rest=True,
        player=dict(
            xp=500, stage=12, pet="", pets=[], job="warrior", path="", gear=1, rank=0,
            loot=[0, 1], wins=5, prestige=0, trip="", battle=None, trophies=[], skin=0,
            alias="me0001", wood=4, titles=[], title="", legendary=False,
            streak=3, bestStreak=4, lastPlanDay="2026-12-14",
            secrets={}, weapons=[], weapon="",
        ),
        guild=dict(
            week="2026-12-14", spirit=10, hp=200, maximum=400, board={}, boss=0,
            village={"hall": 1, "forge": 0, "tree": 1, "market": 0, "monument": 0},
            roster={}, victories=1,
        ),
    )

    def rpc(name, user_id, **params):
        return deepcopy(player_snap)

    # 22 guilds and 30 players across teams to verify top-20 / top-25 truncation and sorting
    db_rows = []
    for t in range(1, 23):
        roster = {}
        for j in range(2 if t <= 8 else 1):
            roster[f"t{t:02d}p{j}"] = {
                "power": t * 100 + j * 5, "level": 10 + t, "job": "mage",
                "weapon": "heartwood_blade" if t == 22 else "", "stage": t, "bestStreak": t,
            }
        db_rows.append({
            "team": t,
            "state": {
                "victories": t % 5,
                "village": {"hall": 1, "forge": 0, "tree": 0, "market": 0, "monument": 0},
                "roster": roster,
            },
        })

    app = FastAPI()
    app.include_router(vitalia.router)
    app.dependency_overrides[vitalia.token_authorization] = lambda: SimpleNamespace(user_id="alice")
    monkeypatch.setattr(vitalia, "game_transaction", rpc)
    monkeypatch.setattr(vitalia, "_load_guilds", lambda: db_rows)
    client = TestClient(app)

    res = client.get("/vitalia/rankings")
    assert res.status_code == 200
    body = res.json()
    assert len(body["guilds"]) == 20
    assert len(body["players"]) == 25
    assert body["guilds"][0]["team"] == 22
    assert set(body["guilds"][0].keys()) == {"team", "power", "members", "victories", "villageLevel"}
    assert set(body["players"][0].keys()) == {"alias", "team", "power", "level", "job", "weapon", "stage", "bestStreak"}
    assert body["myTeam"] == 1 and body["myAlias"] == "me0001"
    assert body["myPower"] == power_score(player_snap["player"], player_snap["guild"]["village"])
    assert body["guilds"] == sorted(body["guilds"], key=lambda g: -g["power"])
    assert body["players"] == sorted(body["players"], key=lambda m: -m["power"])

    # DB failure fallback -> caller's own snapshot
    def boom():
        raise RuntimeError("db offline")

    monkeypatch.setattr(vitalia, "_load_guilds", boom)
    fb = client.get("/vitalia/rankings")
    assert fb.status_code == 200
    fb_body = fb.json()
    assert len(fb_body["guilds"]) == 1 and fb_body["guilds"][0]["team"] == 1
    assert fb_body["guilds"][0]["members"] == 1
    assert len(fb_body["players"]) == 1 and fb_body["players"][0]["alias"] == "me0001"
    assert fb_body["players"][0]["power"] == fb_body["myPower"]
    assert fb_body["myGuildPower"] == fb_body["guilds"][0]["power"]


def test_preview_rankings_endpoint():
    from scripts import vitalia_preview

    client = TestClient(vitalia_preview.app)
    res = client.get("/vitalia/rankings", headers={"host": "127.0.0.1"})
    assert res.status_code == 200
    body = res.json()
    assert len(body["guilds"]) >= 3
    assert any(g["team"] == 1 for g in body["guilds"])
    assert body["myTeam"] == 1 and body["myPower"] > 0
