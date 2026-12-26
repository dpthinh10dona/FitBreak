"""Reviewed subset of doi:10.5281/zenodo.4788775, grouped by Scanner class."""
from secrets import choice

CARDS = {
    "freshapples": ("x7yolcwf", "mvsxtxof"),
    "freshbanana": ("tgbe3yis", "ekj1stha"),
    "freshoranges": ("re1ruxjt", "0fe9ltox"),
    "rottenapples": ("lh2836xm", "3abczpas"),
    "rottenbanana": ("dxktwhng", "iv61ra86"),
    "rottenoranges": ("ez36h53a", "xgry3u1u"),
}
ANSWERS = {card: (label.removeprefix("fresh").removeprefix("rotten").rstrip("s"),
                  "fresh" if label.startswith("fresh") else "rotten")
           for label, cards in CARDS.items() for card in cards}
COST = {"smoothie": ("banana", "orange"), "compote": ("apple", "orange")}


def market(p, action, value):
    basket = p["basket"]
    stall = p["stall"]
    if p["battle"]:
        raise ValueError
    if action == "craft":
        if value not in COST or any(basket[k] < 1 for k in COST[value]):
            raise ValueError
        if value == "smoothie":
            if p["energy"] >= 5:
                raise ValueError
            p["energy"] += 1
        else:
            if p.get("compote"):
                raise ValueError
            p["compote"] = True
        for fruit in COST[value]:
            basket[fruit] -= 1
        return

    if action == "drawFruit":
        remaining = [card for card in ANSWERS if card not in stall["used"]]
        if stall.get("card") or not remaining:
            raise ValueError
        # Offer each ingredient once per three questions.
        recent = {ANSWERS[c][0] for c in stall["used"][len(stall["used"]) // 3 * 3:]}
        stall["card"] = choice([c for c in remaining if ANSWERS[c][0] not in recent])
        stall.pop("feedback", None)
        return

    card, _, answer = value.partition(":")
    if card != stall.get("card") or answer not in ("fresh", "rotten"):
        raise ValueError
    fruit, status = ANSWERS[card]
    correct = answer == status
    if correct:
        basket[fruit] += 1
        p["fruitSorted"] = p.get("fruitSorted", 0) + 1
    stall["used"].append(stall.pop("card"))
    stall["feedback"] = dict(card=card, fruit=fruit, status=status, correct=correct)
