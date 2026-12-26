from datetime import date, timedelta

import pytest

from api.app.services.vitalia import RUMORS, SIDE_QUESTS, SIDE_STEPS, play

EXPECTED_REWARDS = {
    "spring_stones": dict(xp=35, delta=25, wood=3, energy=0, tonic=False),
    "firefly_jar": dict(xp=30, delta=20, wood=2, energy=0, tonic=False),
    "drought_soup": dict(xp=35, delta=25, wood=0, energy=1, tonic=False),
    "star_shards": dict(xp=40, delta=30, wood=4, energy=0, tonic=False),
    "village_patrol": dict(xp=35, delta=25, wood=2, energy=0, tonic=False),
    "calming_herbs": dict(xp=35, delta=20, wood=0, energy=0, tonic=True),
    "milo_riddles": dict(xp=30, delta=45, wood=0, energy=0, tonic=False),
}


def fresh(day="2026-12-14"):
    s = dict(day=day, active=1, coins=0, team=1, player={}, guild={},
             trained=False, pause=False, rest=True)
    play(s, "sync")
    return s


def test_all_seven_side_quests_rewards_gating_and_explorer_trophy():
    assert set(SIDE_QUESTS) == set(EXPECTED_REWARDS)
    s = fresh()
    p = s["player"]

    for idx, (qid, reward) in enumerate(EXPECTED_REWARDS.items(), start=1):
        # Out-of-order step rejected before accept
        with pytest.raises(ValueError):
            play(s, "side", f"{qid}:1")
        with pytest.raises(ValueError):
            play(s, "side", f"{qid}:return")

        xp_before, wood_before, energy_before = p["xp"], p["wood"], p["energy"]
        p["tonic"] = False

        # Step-by-step progression with strict ordering
        for step_num, step in enumerate(SIDE_STEPS[:-1], start=1):
            # Cannot skip ahead or repeat previous step
            with pytest.raises(ValueError):
                play(s, "side", f"{qid}:{SIDE_STEPS[step_num]}")
            res = play(s, "side", f"{qid}:{step}")
            assert p["sideQuests"][qid] == step_num
            assert res["delta"] == 0
            assert p["xp"] == xp_before

        # Return completes quest with exact rewards
        res = play(s, "side", f"{qid}:return")
        assert p["sideQuests"][qid] == 5
        assert p["xp"] == xp_before + reward["xp"]
        assert res["delta"] == reward["delta"]
        assert p["wood"] == wood_before + reward["wood"]
        assert p["energy"] == min(5, energy_before + reward["energy"])
        if reward["tonic"]:
            assert p["tonic"] is True
        else:
            assert p["tonic"] is False

        # Explorer trophy unlocks strictly at 3rd completion
        if idx < 3:
            assert "explorer" not in p["trophies"]
        else:
            assert "explorer" in p["trophies"]

        # One-time completion: duplicate return or restart rejected
        for bad_step in SIDE_STEPS:
            with pytest.raises(ValueError):
                play(s, "side", f"{qid}:{bad_step}")


def test_drought_soup_energy_caps_at_five():
    s = fresh()
    p = s["player"]
    p["energy"] = 5
    for step in SIDE_STEPS:
        play(s, "side", f"drought_soup:{step}")
    assert p["energy"] == 5


def test_side_quests_preserved_across_prestige():
    s = fresh()
    p = s["player"]
    for step in SIDE_STEPS:
        play(s, "side", f"milo_riddles:{step}")
    p.update(xp=5000, stage=50, battle=None)
    play(s, "prestige")
    assert p["stage"] == 0 and p["xp"] == 0
    assert p["sideQuests"] == {"milo_riddles": 5}


def test_daily_rumor_rotation_progress_and_midnight_rollover():
    base = date(2026, 12, 14)
    seen = []
    for offset in range(len(RUMORS)):
        d = (base + timedelta(days=offset)).isoformat()
        s = fresh(d)
        expected_id = RUMORS[(base + timedelta(days=offset)).toordinal() % len(RUMORS)]
        assert s["player"]["rumor"] == {"id": expected_id, "step": 0}
        seen.append(expected_id)
    assert len(set(seen)) == len(RUMORS)

    s = fresh("2026-12-14")
    p = s["player"]
    expected_day1 = RUMORS[date(2026, 12, 14).toordinal() % len(RUMORS)]
    assert p["rumor"]["id"] == expected_day1

    # Step gating before accept
    with pytest.raises(ValueError):
        play(s, "rumor", "1")
    with pytest.raises(ValueError):
        play(s, "rumor", "return")

    # Progress and verify same-day sync preserves progress
    assert play(s, "rumor", "accept")["delta"] == 0
    assert p["rumor"]["step"] == 1
    play(s, "sync")
    assert p["rumor"] == {"id": expected_day1, "step": 1}

    with pytest.raises(ValueError):
        play(s, "rumor", "accept")
    with pytest.raises(ValueError):
        play(s, "rumor", "2")

    play(s, "rumor", "1")
    assert p["rumor"]["step"] == 2
    play(s, "rumor", "2")
    assert p["rumor"]["step"] == 3

    xp_before, wood_before = p["xp"], p["wood"]
    res = play(s, "rumor", "return")
    assert p["rumor"]["step"] == 4
    assert p["xp"] == xp_before + 25
    assert p["wood"] == wood_before + 2
    assert res["delta"] == 15

    # Duplicate completion rejected
    for step in ("accept", "1", "2", "return"):
        with pytest.raises(ValueError):
            play(s, "rumor", step)

    # Midnight rollover resets step to 0 and rotates to next rumor
    s["day"] = "2026-12-15"
    play(s, "sync")
    expected_day2 = RUMORS[date(2026, 12, 15).toordinal() % len(RUMORS)]
    assert expected_day2 != expected_day1
    assert p["rumor"] == {"id": expected_day2, "step": 0}


def test_legacy_null_migration_and_malformed_inputs():
    s = fresh("2026-12-14")
    p = s["player"]
    expected_id = RUMORS[date(2026, 12, 14).toordinal() % len(RUMORS)]

    # Explicit None migration for both sideQuests and rumor
    p["sideQuests"] = None
    p["rumor"] = None
    play(s, "sync")
    assert p["sideQuests"] == {}
    assert p["rumor"] == {"id": expected_id, "step": 0}

    # Non-dict legacy rumor also repaired on same-day sync
    p["rumor"] = "legacy-invalid"
    play(s, "sync")
    assert p["rumor"] == {"id": expected_id, "step": 0}

    # Absent keys repaired on same-day sync
    p.pop("sideQuests")
    p.pop("rumor")
    play(s, "sync")
    assert p["sideQuests"] == {}
    assert p["rumor"] == {"id": expected_id, "step": 0}

    # Malformed inputs raise ValueError cleanly
    for bad in ("", "spring_stones", "bad:accept", "spring_stones:2",
                "spring_stones:extra:1", "spring_stones:accept:extra"):
        with pytest.raises(ValueError):
            play(s, "side", bad)

    for bad in ("", "bad", "rumor:bad", "accept:extra", "0"):
        with pytest.raises(ValueError):
            play(s, "rumor", bad)

    # No medical fields enter side quest / rumor state
    play(s, "side", "spring_stones:accept")
    play(s, "rumor", "accept")
    assert set(p["rumor"]) == {"id", "step"}
    assert all(isinstance(k, str) and isinstance(v, int) for k, v in p["sideQuests"].items())
