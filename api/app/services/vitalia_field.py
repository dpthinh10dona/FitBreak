"""Replay bounded 100 ms input samples. The client never supplies HP or rewards."""
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQR"
DIRECTIONS = ((0, 0), (0, -1), (1, -1), (1, 0), (1, 1),
              (0, 1), (-1, 1), (-1, 0), (-1, -1))


def resolve(player, inputs):
    b = player["battle"]
    if not b or not 1 <= len(inputs) <= 1200:
        raise ValueError("No encounter")
    a = b["stats"]
    x, y, ex, ey = 240, 228, 240, 103
    hp, enemy = b["hp"], b["enemy"]
    ready, strike, guard, dodge, skill = 0, 20, -1, -1, 0
    job = player["job"]
    for tick, char in enumerate(inputs):
        action, direction = divmod(ALPHABET.index(char), 9)
        dx, dy = DIRECTIONS[direction]
        if action == 2 and tick >= ready:
            dodge, ready = tick + 3, tick + 8
        step = (18 if tick <= dodge else 9) if not dx * dy else (13 if tick <= dodge else 6)
        x = min(430, max(50, x + dx * step))
        y = min(260, max(85, y + dy * step))
        dist = (x - ex) ** 2 + (y - ey) ** 2
        rage = enemy * 2 <= b["maximum"]
        if tick < strike - 6 and dist > 32 ** 2:
            speed = 6 if rage else 4
            ex += max(-speed, min(speed, x - ex))
            ey += max(-speed, min(speed, y - ey))
        if tick >= ready and action in (1, 3, 4, 5):
            reach = 153 if job in ("ranger", "mage") else 65
            hit = a["attack"] + (4 if player["lantern"] >= 2 else 0)
            ready = tick + 5
            if action == 3:
                guard = tick + 9
                hit //= 3
            if action in (4, 5) and tick < skill:
                hit = 0
            elif action in (4, 5):
                skill = tick + 32
                reach = 180
                hit += a["skill"]
                if action == 5 or job == "healer":
                    hp = min(a["hp"], hp + a["hp"] // 4)
                if job == "guardian":
                    guard = tick + 12
                if job in ("warrior", "mage", "ranger"):
                    hit += a["attack"]
            if dist <= reach ** 2 and hit:
                enemy -= hit
                if player["pet"] == "clover":
                    hp = min(a["hp"], hp + 4)
        if enemy <= 0:
            return True
        if tick == strike:
            if dist <= (82 if rage else 61) ** 2 and tick > dodge:
                damage = max(2, 16 + b["stage"] - a["defense"]) * (2 if rage else 1)
                hp -= damage // 5 if tick <= guard else damage
            strike += 14 if rage else 20
        if hp <= 0:
            return False
    if len(inputs) == 1200:
        return False
    raise ValueError("Encounter unfinished")
