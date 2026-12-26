"""Server-owned Vitalia rules. No medical details enter the game state."""
from datetime import date, timedelta
from secrets import token_hex
from .vitalia_field import resolve
from .vitalia_market import market, ANSWERS

JOBS = ("warrior", "guardian", "healer", "mage", "ranger")
PETS = ("ember", "moss", "lumi", "astra", "clover")
BUILDINGS = ("hall", "forge", "tree", "market", "monument")
RUMORS = ("relight_lamps", "stray_kitten", "river_basket", "gate_check", "clinic_flowers", "dry_firewood")
SIDE_STEPS = ("accept", "1", "2", "3", "return")
RUMOR_STEPS = ("accept", "1", "2", "return")
SIDE_QUESTS = {
    "spring_stones": (35, 25, 3, 0, False),
    "firefly_jar": (30, 20, 2, 0, False),
    "drought_soup": (35, 25, 0, 1, False),
    "star_shards": (40, 30, 4, 0, False),
    "village_patrol": (35, 25, 2, 0, False),
    "calming_herbs": (35, 20, 0, 0, True),
    "milo_riddles": (30, 45, 0, 0, False),
}
XP = {"plan": 50, "break": 10, "meal": 20, "focus": 10, "check": 10, "guild": 10}
SECRETS = {
    "sec_root": "heartwood_blade",
    "sec_glass": "stillmind_staff",
    "sec_river": "dewdrop_bow",
    "sec_ember": "dawnbreaker",
}
WEAPONS = {
    "heartwood_blade": {"secret": "sec_root", "coins": 420, "wood": 12, "atk": 12, "def": 4, "skl": 10, "hp": 0},
    "stillmind_staff": {"secret": "sec_glass", "coins": 520, "wood": 16, "atk": 10, "def": 0, "skl": 18, "hp": 25},
    "dewdrop_bow": {"secret": "sec_river", "coins": 480, "wood": 14, "atk": 16, "def": 0, "skl": 12, "hp": 0},
    "dawnbreaker": {"secret": "sec_ember", "coins": 680, "wood": 20, "atk": 20, "def": 8, "skl": 18, "hp": 35},
}


def secret_ready(p, sec_id):
    if sec_id == "sec_root":
        return p.get("bestStreak", 0) >= 3 and p.get("blooms", 0) >= 3
    if sec_id == "sec_glass":
        return p.get("blooms", 0) >= 10 and p.get("activeDays", 0) >= 5 and len(p.get("memories") or []) >= 3
    if sec_id == "sec_river":
        return (len(p.get("recipes") or []) >= 5 and p.get("fruitSorted", 0) >= 24
                and sum(1 for v in (p.get("sideQuests") or {}).values() if v >= 5) >= 3)
    if sec_id == "sec_ember":
        return p.get("bestStreak", 0) >= 7 and p.get("activeDays", 0) >= 14 and p.get("stage", 0) >= 50
    return False


def require(condition):
    if not condition:
        raise ValueError("Action unavailable")


def level(p):
    return min(50, 1 + p["xp"] // 100)


def award(p, amount):
    p["xp"] += amount + (amount // 10 if p["pet"] == "astra" else 0)


DISHES = ("rice", "soup", "bread", "greens", "fruit")


def support(s):
    """One daily contribution per qualifying quest. Only aggregate game points leave the player."""
    p, g = s["player"], s["guild"]
    if s.get("team") is None:
        return
    for key, amount in (("plan", 32), ("break", 12), ("focus", 12)):
        if key not in p["quests"] or key in p["sent"]:
            continue
        p["sent"].append(key)
        if not g["maximum"]:
            g["maximum"] = g["hp"] = max(1, s["active"]) * 400
        damage = min(g["hp"], amount)
        if damage:
            row = g["board"].setdefault(p["alias"], {})
            role = p["job"] or "warrior"
            row[role] = row.get(role, 0) + damage
            g["hp"] -= damage
            if not g["hp"]:
                g["victories"] += 1
        g["spirit"] = min(100, g.get("spirit", 0) + amount)


def quest(p, key, day):
    if key in p["quests"]:
        return
    p["quests"].append(key)
    award(p, XP[key])
    if key in ("plan", "break"):
        p["energy"] = min(5, p["energy"] + (2 if key == "plan" else 1))
        if not p["grew"]:
            p["grew"] = True
            p["activeDays"] += 1
    if key == "focus":
        p["blooms"] += 1
        p["wood"] += 1
    if key == "plan":
        prev = (day - timedelta(days=1)).isoformat()
        p["streak"] = p.get("streak", 0) + 1 if p.get("lastPlanDay") == prev else 1
        p["lastPlanDay"] = day.isoformat()
        p["bestStreak"] = max(p.get("bestStreak", 0), p["streak"])
        p["planDays"].append(day.weekday())
        if len(p["planDays"]) == 4:
            p["wood"] += 4
            p["gardenLight"] = True
    if key == "check":
        p["tonic"] = True
    if key == "meal":
        dish = p.get("dish") or "rice"
        if dish not in p["recipes"]:
            p["recipes"].append(dish)
        p["dish"] = dish
        p["packed"] = dish
    if len(p["quests"]) == 4:
        p["days"].append(day.weekday())
        p["seasonDays"] += 1


def refresh(s):
    day = date.fromisoformat(s["day"])
    week = (day - timedelta(days=day.weekday())).isoformat()
    season = day.strftime("%Y-%m")
    p, g = s["player"], s["guild"]
    if not p:
        p.update(xp=0, stage=0, pet="", pets=[], job="", path="", gear=0, rank=0,
                 loot=[0], wins=0, prestige=0, trip="", battle=None, trophies=[], skin=0,
                 alias=token_hex(4), wood=0, titles=[], title="", legendary=False)
    # Older saves may have explicit nulls as well as absent village/progression fields.
    for key, default in (("lantern", 0), ("decor", 0), ("errands", {}),
                         ("friends", {}), ("memories", []), ("bonds", {}),
                         ("sideQuests", {}), ("act2", False), ("fruitSorted", 0),
                         ("choices", []), ("activeDays", 0), ("blooms", 0),
                         ("recipes", []), ("planDays", []), ("grew", False),
                         ("sent", []), ("gardenLight", False),
                         ("streak", 0), ("bestStreak", 0), ("lastPlanDay", ""),
                         ("secrets", {}), ("weapons", []), ("weapon", ""),
                         ("basket", dict(apple=0, banana=0, orange=0))):
        if p.get(key) is None:
            p[key] = default.copy() if isinstance(default, (dict, list)) else default
    if p.get("season") != season:
        p.update(season=season, seasonDays=0, seasonClaim=False)
    if p.get("week") != week:
        p.update(week=week, planDays=[], days=[], weekly=False, claimed=[], event=False)
    if p.get("day") != s["day"] or "stall" not in p:
        p["stall"] = dict(used=[], limit=len(ANSWERS))
    if p.get("day") != s["day"] or p.get("rumor") is None or not isinstance(p.get("rumor"), dict):
        p["rumor"] = {"id": RUMORS[day.toordinal() % len(RUMORS)], "step": 0}
    if p.get("day") != s["day"]:
        if p.get("day"):
            history = p.setdefault("journey", [])
            history.append([p["day"], p.get("quests", [])])
            del history[:-7]
        p.update(grew=False, sent=[], dish="", day=s["day"], quests=[], chest=False, energy=3, dungeon=False, donated=False, soup=False)
    if g.get("week") != week:
        village = g.get("village")
        roster = g.get("roster")
        g.update(week=week, spirit=0, hp=0, maximum=0, board={}, boss=day.isocalendar().week % 5,
                 village=dict.fromkeys(BUILDINGS, 0) if village is None else village,
                 roster={} if roster is None else roster,
                 victories=g.get("victories", 0))
    else:
        if g.get("village") is None:
            g["village"] = dict.fromkeys(BUILDINGS, 0)
        if g.get("roster") is None:
            g["roster"] = {}
    if s["trained"]:
        quest(p, "plan", day)
    if s["pause"]:
        quest(p, "break", day)
    support(s)
    return day


def stats(p, village):
    lv, pet, gear = level(p), p["pet"], p["gear"]
    bonus = p["rank"] + p["prestige"] + gear * 2
    w = WEAPONS.get(p.get("weapon") or "")
    return {
        "hp": 100 + 4 * lv + 5 * village["tree"] + 20 * (p["path"] == "ward") + (w["hp"] if w else 0),
        "attack": 17 + lv * 2 + bonus + 5 * (pet == "ember") + 6 * (p["path"] == "power") + (w["atk"] if w else 0),
        "defense": 3 + lv // 2 + 4 * (pet == "moss") + 2 * (gear >= 1) + (w["def"] if w else 0),
        "skill": 12 + lv + bonus + 6 * (gear >= 3) + (w["skl"] if w else 0),
    }


def power_score(p, village):
    st = stats(p, village)
    return (st["hp"] + st["attack"] * 6 + st["defense"] * 8 + st["skill"] * 5
            + len(p.get("weapons") or []) * 40 + p.get("prestige", 0) * 60)


def guild_power(g):
    roster = g.get("roster") if isinstance(g.get("roster"), dict) else {}
    village = g.get("village") if isinstance(g.get("village"), dict) else {}
    return (sum(m.get("power", 0) for m in roster.values() if isinstance(m, dict))
            + sum(v for v in village.values() if isinstance(v, int)) * 40
            + (g.get("victories", 0) or 0) * 120)


def build_rankings(guild_rows, my_team, my_player, my_guild, my_power):
    guilds = []
    players = []
    my_guild_power = 0
    seen_teams = set()
    for row in guild_rows:
        team_id = row.get("team")
        if team_id is None:
            continue
        st = row.get("state") if isinstance(row.get("state"), dict) else {}
        seen_teams.add(team_id)
        roster = st.get("roster") if isinstance(st.get("roster"), dict) else {}
        village = st.get("village") if isinstance(st.get("village"), dict) else {}
        victories = st.get("victories", 0) or 0
        gp = guild_power(st)
        if team_id == my_team:
            my_guild_power = gp
        guilds.append({
            "team": team_id,
            "power": gp,
            "members": len(roster),
            "victories": victories,
            "villageLevel": sum(v for v in village.values() if isinstance(v, int)),
        })
        for alias, member in roster.items():
            if not isinstance(member, dict):
                continue
            players.append({
                "alias": str(alias),
                "team": team_id,
                "power": member.get("power", 0) or 0,
                "level": member.get("level", 1) or 1,
                "job": member.get("job", "") or "",
                "weapon": member.get("weapon", "") or "",
                "stage": member.get("stage", 0) or 0,
                "bestStreak": member.get("bestStreak", 0) or 0,
            })
    if my_team is not None and my_team not in seen_teams:
        my_guild_power = guild_power(my_guild)
    guilds.sort(key=lambda item: (-item["power"], -item["victories"], item["team"]))
    players.sort(key=lambda item: (-item["power"], -item["stage"], item["alias"]))
    return {
        "guilds": guilds[:20],
        "players": players[:25],
        "myTeam": my_team,
        "myAlias": my_player.get("alias", ""),
        "myPower": my_power,
        "myGuildPower": my_guild_power,
    }


def begin(p, mode, attributes):
    require(not p["battle"] and (mode == "practice" or p["energy"] > 0))
    if mode == "practice":
        p["battle"] = dict(mode=mode, stage=1, hp=attributes["hp"], enemy=75, maximum=75,
                           region=0, turn=1, cooldown=0, log=[], stats=attributes)
        return
    stage = p["stage"] + 1
    if mode == "story":
        require(stage <= 80 and level(p) >= (stage - 1) // 10 * 5 + 1)
        if stage > 50:
            require(p.get("act2"))
        if stage % 10 == 4:
            p["loot"] = sorted(set(p["loot"] + [min(4, 1 + stage // 10)]))
            p["stage"] = stage
            award(p, 20)
            return 15
    elif mode == "dungeon":
        require(level(p) >= 10 and not p["dungeon"])
        stage = level(p)
    elif mode == "legend":
        require(level(p) >= 30 and not p["legendary"])
        stage = 45
    else:
        require(mode == "event" and not p["event"])
        stage = level(p) + 2
    elite = stage % 10 in (0, 5, 9) or mode != "story"
    scaled = stage if stage <= 50 else 50 + (stage - 50) // 3
    health = (56 + scaled * 7) * (2 if elite else 1)
    region = (stage - 1) // 10 if mode == "story" else (4 if mode == "legend" else stage % 5)
    dish = p.pop("packed", "")
    compote = bool(p.pop("compote", False))
    tonic = bool(p.pop("tonic", False))
    attributes["hp"] += 15 * compote
    attributes["hp"] += 20 * (dish == "rice") + 10 * tonic
    attributes["defense"] += 5 * (dish == "soup")
    attributes["attack"] += 4 * (dish == "greens")
    if dish != "bread":
        p["energy"] -= 1
    p["battle"] = dict(mode=mode, stage=stage, dish=dish, compote=compote, tonic=tonic,
                       hp=attributes["hp"], enemy=health, maximum=health, region=region,
                       turn=1, cooldown=0, log=[], **{"stats": attributes})
    return 0


def victory(p, b):
    mode, stage = b["mode"], b["stage"]
    if mode == "practice":
        p["battle"] = None
        return 0
    if b.get("dish") == "fruit":
        award(p, 10)
    p["wins"] += 1
    p["wood"] += 1
    p["battle"] = None
    award(p, 30 if mode == "story" else 45)
    grade = 0
    bonus = 0
    if mode == "story":
        if p["lantern"] == 2:
            p["lantern"] = 3
        p["stage"] = stage
        if stage % 10 == 8:
            pet = PETS[(stage // 10 + 1) % 5]
            if pet not in p["pets"]:
                p["pets"].append(pet)
            else:
                p["wood"] += 3
                bonus = 10
        if stage % 10 == 0:
            grade = min(4, stage // 10 + 1)
            title = str(stage // 10)
            if title not in p["titles"]:
                p["titles"].append(title)
            p["title"] = title
    elif mode == "legend":
        p["legendary"] = True
        grade = 4
    else:
        p[mode] = True
        grade = 2 + (level(p) >= 20)
    if p["pet"] == "lumi" and p["wins"] % 5 == 0:
        grade = min(4, grade + 1)
    p["loot"] = sorted(set(p["loot"] + [grade]))
    return 8 + grade * 5 + bonus


def cancel_battle(p):
    b = p["battle"]
    if b["mode"] != "practice":
        if b.get("dish") != "bread":
            p["energy"] = min(5, p["energy"] + 1)
        if b.get("dish"):
            p["packed"] = b["dish"]
        if b.get("compote"):
            p["compote"] = True
        if b.get("tonic"):
            p["tonic"] = True
    p["battle"] = None


def turn(p, move):
    b = p["battle"]
    require(b and move in ("attack", "shield", "skill"))
    a, job, n = b["stats"], p["job"], b["turn"]
    region = b["region"]
    heavy = n % (2 if region == 1 else 3) == 0
    hit = a["attack"]
    guard = move == "shield"
    heal = 4 if p["pet"] == "clover" else 0
    if move == "skill":
        require(level(p) >= 8 and job and not b["cooldown"])
        b["cooldown"] = 4
        hit += a["skill"]
        if job == "warrior":
            hit += a["attack"]
        elif job == "guardian":
            guard = True
        elif job == "healer":
            heal += a["hp"] // 3
        elif job == "mage":
            hit += b["maximum"] // 6
        elif job == "ranger":
            hit = hit * 2 if n % 2 else hit + a["attack"]
    elif guard:
        hit //= 3
    if p["gear"] >= 2 and n % 4 == 0:
        hit *= 2
    raged = b["enemy"] <= b["maximum"] // 2
    if region == 0 and guard and heavy:
        hit += a["attack"]
    if region == 2 and n % 2 == 0 and move == "attack":
        hit //= 2
    if region == 3 and move == "shield":
        heal += a["hp"] // 10
    if region == 4 and raged:
        hit += a["skill"] // 2
    if region == 5 and move == "shield" and b["cooldown"] > 0:
        b["cooldown"] -= 1
    if region == 6 and move == "skill":
        hit += a["skill"] // 3
    if region == 7 and raged and guard:
        heal += a["hp"] // 8
        hit += a["attack"] // 2
    b["enemy"] = max(0, b["enemy"] - hit)
    scaled = b["stage"] if b["stage"] <= 50 else 50 + (b["stage"] - 50) // 3
    incoming = max(1, 11 + scaled - a["defense"]) * (3 if heavy else 1)
    if region == 4 and raged:
        incoming += 10
    if guard:
        incoming //= 5
    if not b["enemy"]:
        incoming = 0
    b["hp"] = min(a["hp"], b["hp"] + heal) - incoming
    b["turn"] += 1
    b["cooldown"] = max(0, b["cooldown"] - 1)
    b["log"] = (b["log"] + [[n, move, hit, incoming]])[-4:]
    p["last"] = b["log"]
    if not b["enemy"]:
        return victory(p, b)
    if b["hp"] <= 0:
        cancel_battle(p)
        return -1
    return 0


def raid(s, day):
    p, g = s["player"], s["guild"]
    require("guild" not in p["quests"])
    if not g["maximum"]:
        g["maximum"] = g["hp"] = max(1, s["active"]) * 400
    job = p["job"] or "warrior"
    phase = int(g["hp"] * 3 <= g["maximum"] * 2) + int(g["hp"] * 3 <= g["maximum"])
    preferred = (("warrior", "ranger"), ("mage",), ("guardian", "healer"))[phase]
    points = 85 + min(25, level(p)) + 5 * g["village"]["hall"] + 20 * (job in preferred)
    points = min(g["hp"], points)
    if points:
        row = g["board"].setdefault(p["alias"], {})
        row[job] = row.get(job, 0) + points
        g["hp"] -= points
        if not g["hp"]:
            g["victories"] += 1
    quest(p, "guild", day)
    p["wood"] += 2


def play(s, action, value=""):
    day = refresh(s)
    p, g = s["player"], s["guild"]
    village = g["village"]
    delta = 0
    result = action
    if action == "sync":
        pass
    elif action == "lantern":
        require((p["lantern"], value) in ((0, "accept"), (1, "sword"), (3, "crystal"), (4, "return")))
        p["lantern"] += 1
        if value == "sword" and p["stage"] > 0:
            p["lantern"] = 3
        if value == "return":
            award(p, 40)
            p["friends"]["Auren"] = 1
            p["wood"] += 2
            delta = 25
    elif action == "errand":
        npc, _, step = value.partition(":")
        require(npc in ("Hana", "Bram", "Lyra", "Kael", "Milo"))
        n = p["errands"].get(npc, 0)
        require(n < 3 and step == ("accept", "find", "return")[n])
        p["errands"][npc] = n + 1
        if n == 2:
            p["friends"][npc] = 1
            award(p, 15)
            p["wood"] += 1
    elif action == "side":
        qid, sep, step = value.partition(":")
        require(sep == ":" and qid in SIDE_QUESTS and step in SIDE_STEPS)
        cur = p["sideQuests"].get(qid, 0)
        require(cur < len(SIDE_STEPS) and step == SIDE_STEPS[cur])
        p["sideQuests"][qid] = cur + 1
        if cur == len(SIDE_STEPS) - 1:
            xp, delta, wood, energy, tonic = SIDE_QUESTS[qid]
            award(p, xp)
            if wood:
                p["wood"] += wood
            if energy:
                p["energy"] = min(5, p["energy"] + energy)
            if tonic:
                p["tonic"] = True
    elif action == "rumor":
        cur = p["rumor"]["step"]
        require(value in RUMOR_STEPS and cur < len(RUMOR_STEPS) and value == RUMOR_STEPS[cur])
        p["rumor"]["step"] = cur + 1
        if cur == len(RUMOR_STEPS) - 1:
            award(p, 25)
            p["wood"] += 2
            delta = 15
    elif action == "bond":
        npc, _, tier_str = value.partition(":")
        require(npc in ("Auren", "Hana", "Bram", "Lyra", "Kael", "Milo", "Sori") and tier_str in ("2", "3"))
        tier = int(tier_str)
        cur = p["bonds"].get(npc, 0)
        if tier == 2:
            require(cur == 0)
            if npc == "Sori":
                require(p.get("fruitSorted", 0) >= 3)
            else:
                require(p["friends"].get(npc) == 1)
            require(p["stage"] >= 20 or p["activeDays"] >= 7)
            p["bonds"][npc] = 2
            if npc == "Sori":
                p["friends"]["Sori"] = 1
            award(p, 20)
            p["wood"] += 2
        else:
            require(cur == 2 and (p["stage"] >= 40 or p["activeDays"] >= 14))
            p["bonds"][npc] = 3
            award(p, 30)
            delta = 20
    elif action == "act2":
        require(p["stage"] >= 50 and level(p) >= 26 and not p.get("act2") and not p["battle"])
        p["act2"] = True
        award(p, 25)
    elif action == "decorate":
        require(value in ("0", "1", "2"))
        p["decor"] = int(value)
    elif action == "memory":
        require(value in ("0", "1", "2", "3", "4", "5", "6", "7"))
        i = int(value)
        require(i not in p["memories"] and p["stage"] >= i * 10 and level(p) >= 1 + i * 5)
        if i >= 5:
            require(p.get("act2") or p["stage"] > 50)
        p["memories"].append(i)
        p["wood"] += 2
        award(p, 10)
    elif action in ("drawFruit", "sortFruit", "craft"):
        market(p, action, value)
    elif action == "cook":
        require(not p.get("soup") and p["energy"] < 5 and p["wood"] >= 1)
        p["wood"] -= 1
        p["energy"] += 1
        p["soup"] = True
    elif action == "sell":
        require(not p["battle"] and value in ("1", "2", "3", "4"))
        item = int(value)
        require(item in p["loot"] and item not in (p["gear"], p["skin"]))
        p["loot"].remove(item)
        delta = item * 15
    elif action == "forge":
        require(not p["battle"] and value in ("1", "2", "3", "4"))
        item = int(value)
        if item in p["loot"]:
            require(item not in (p["gear"], p["skin"]))
            p["loot"].remove(item)
            p["wood"] += 2 * item
        else:
            require(p["wood"] >= 4 * item)
            p["wood"] -= 4 * item
            p["loot"] = sorted(p["loot"] + [item])
    elif action == "meal":
        require(value in DISHES)
        if "meal" not in p["quests"]:
            p["dish"] = value
            quest(p, "meal", day)
    elif action == "quest":
        require(value in ("meal", "check", "focus") or (value == "plan" and s["rest"]))
        quest(p, value, day)
    elif action == "chest":
        require(len(p["quests"]) >= 4 and not p["chest"])
        p["chest"] = True
        p["wood"] += 3
        delta = 15
    elif action == "weekly":
        require(len(p["days"]) >= 4 and not p["weekly"])
        p["weekly"] = True
        delta = 50
    elif action == "season":
        require(p["seasonDays"] >= 12 and not p["seasonClaim"])
        p["seasonClaim"] = True
        if p["season"] not in p["titles"]:
            p["titles"].append(p["season"])
        delta = 100
    elif action == "choice":
        require(value in ("light", "listen") and len(p["choices"]) < 8)
        require(p["stage"] == len(p["choices"]) * 10 + 4)
        p["choices"].append(value)
        if value == "light":
            p["wood"] += 3
        else:
            award(p, 20)
    elif action == "fight":
        if value == "story":
            require(p["stage"] % 10 != 4 or len(p["choices"]) > p["stage"] // 10)
        attributes = stats(p, village)
        if value == "event":
            attributes["attack"] += g.get("spirit", 0) // 10
            attributes["defense"] += g.get("spirit", 0) // 25
        delta = begin(p, value, attributes) or 0
        if value == "event":
            p["battle"]["region"] = g["boss"]
        if delta:
            result = "treasure"
    elif action == "retreat":
        require(p["battle"])
        cancel_battle(p)
    elif action == "field":
        practice = p["battle"] and p["battle"]["mode"] == "practice"
        if resolve(p, value):
            delta = victory(p, p["battle"])
            result = "win"
        else:
            cancel_battle(p)
            result = "loss"
        if practice:
            result = "practice"
    elif action == "turn":
        require(not p["battle"] or p["battle"]["mode"] != "practice")
        require(p["battle"])
        for _ in range(100 if value == "auto" else 1):
            b = p["battle"]
            move = value
            if value == "auto":
                ready = p["job"] and level(p) >= 8 and not b["cooldown"]
                heavy = b["turn"] % (2 if b["region"] == 1 else 3) == 0
                move = "shield" if heavy else "skill" if ready else "attack"
            reward = turn(p, move)
            if reward:
                result = "win" if reward > 0 else "loss"
                delta = max(0, reward)
                break
    elif action in ("job", "path", "pet", "title"):
        require(not p["battle"])
        if action == "job":
            require(level(p) >= 5 and value in JOBS)
        elif action == "path":
            require(level(p) >= 20 and value in ("power", "ward"))
        elif action == "pet":
            require(value in p["pets"] and not p["trip"])
        else:
            require(value in p["titles"])
        p[action] = value
    elif action == "trip":
        require(p["pet"] and not p["battle"])
        if p["trip"]:
            require(p["trip"] < s["day"])
            p["trip"] = ""
            p["pet"] = p.pop("away")
            p["wood"] += 4
            delta = 20
        else:
            p.update(trip=s["day"], away=p["pet"], pet="")
    elif action in ("gear", "skin"):
        require(not p["battle"] and value in [str(x) for x in p["loot"]])
        p[action] = int(value)
    elif action == "upgrade":
        require(level(p) >= 15 and p["rank"] < 10 and not p["battle"])
        delta = -(50 + 10 * p["rank"] - village["forge"] * 5)
        p["rank"] += 1
    elif action == "prestige":
        require(level(p) == 50 and p["stage"] >= 50 and not p["battle"])
        p.update(stage=0, xp=0, prestige=p["prestige"] + 1, job="", path="", choices=[], act2=False)
    elif action == "raid":
        raid(s, day)
    elif action == "claim":
        require(p["alias"] in g["board"])
        for pct in (75, 50, 25, 0):
            if g["hp"] * 100 <= g["maximum"] * pct and pct not in p["claimed"]:
                p["claimed"].append(pct)
                delta += 10 + village["monument"] * 2
                if not pct:
                    p["loot"] = sorted(set(p["loot"] + [4]))
        require(delta > 0)
    elif action == "build":
        require(value in BUILDINGS and village[value] < 5 and p["wood"] >= 3 and not p["donated"])
        p["wood"] -= 3
        p["donated"] = True
        village[value] += 1
    elif action == "buy":
        require(value in ("1", "2", "3", "4") and int(value) not in p["loot"])
        delta = -int(value) * (80 - village["market"] * 5)
        p["loot"] = sorted(p["loot"] + [int(value)])
    elif action == "secret":
        require(value in SECRETS)
        cur = p["secrets"].get(value)
        require(cur != "unlocked")
        ready = secret_ready(p, value)
        if cur is None:
            p["secrets"][value] = "unlocked" if ready else "found"
            award(p, 45 if ready else 20)
        else:
            require(ready)
            p["secrets"][value] = "unlocked"
            award(p, 25)
    elif action == "buyWeapon":
        require(not p["battle"] and value in WEAPONS and value not in p["weapons"])
        spec = WEAPONS[value]
        sec_id = spec["secret"]
        sec_state = p["secrets"].get(sec_id)
        can_promote = sec_state == "found" and secret_ready(p, sec_id)
        require(sec_state == "unlocked" or can_promote)
        require(p["wood"] >= spec["wood"] and s["coins"] >= spec["coins"])
        if can_promote:
            p["secrets"][sec_id] = "unlocked"
        p["wood"] -= spec["wood"]
        delta = -spec["coins"]
        p["weapons"].append(value)
        p["weapon"] = value
    elif action == "weapon":
        require(not p["battle"] and (value == "" or value in p["weapons"]))
        p["weapon"] = value
    else:
        raise ValueError("Unknown action")
    support(s)
    require(s["coins"] + delta >= 0)
    if level(p) >= 3 and "ember" not in p["pets"]:
        p["pets"].append("ember")
        if not p["trip"]:
            p["pet"] = "ember"
    for name, condition in (("first", p["wins"]), ("steady", p["weekly"]),
                            ("collector", len(p["pets"]) == 5), ("hero", p["stage"] >= 50),
                            ("legend", p["legendary"]), ("builder", p["donated"]),
                            ("dawn", p["stage"] >= 80), ("chronicler", len(p["memories"]) >= 5),
                            ("explorer", sum(1 for v in p["sideQuests"].values() if v >= 5) >= 3),
                            ("secret_keeper", len(p["weapons"]) >= 1)):
        if condition and name not in p["trophies"]:
            p["trophies"].append(name)
    pw = power_score(p, village)
    if s.get("team") is not None:
        roster = g["roster"]
        roster[p["alias"]] = {
            "power": pw,
            "level": level(p),
            "job": p["job"],
            "weapon": p["weapon"],
            "stage": p["stage"],
            "bestStreak": p["bestStreak"],
        }
        if len(roster) > 32:
            top = sorted(roster.items(), key=lambda item: (-item[1].get("power", 0), item[0]))[:32]
            g["roster"] = dict(top)
    return dict(player=p, guild=g, level=level(p), stats=stats(p, village), power=pw, day=s["day"],
                rest=s["rest"], coins=s["coins"] + delta, delta=delta, result=result)
