"""Local, disposable Vitalia playtest. Run python scripts/vitalia_preview.py."""
from copy import deepcopy
from datetime import date, timedelta
from hashlib import sha256
from pathlib import Path
import subprocess
import sys
import os
from tempfile import TemporaryDirectory

import uvicorn
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from starlette.middleware.trustedhost import TrustedHostMiddleware

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from api.app.services.vitalia import build_rankings, level, play, power_score, refresh

FRONT = ROOT / "frontend"
PORT = int(os.environ.get("VITALIA_PORT", "8765"))
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1"])
state = dict(day=date.today().isoformat(), coins=300, player={}, guild={}, active=1,
             team=1, trained=False, pause=False, rest=True, revision=0)


@app.get("/vitalia/rankings")
def rankings():
    trial = deepcopy(state)
    refresh(trial)
    p, g = trial["player"], trial["guild"]
    my_power = power_score(p, g["village"])
    my_guild = deepcopy(g)
    my_guild["roster"][p["alias"]] = {
        "power": my_power,
        "level": level(p),
        "job": p["job"],
        "weapon": p["weapon"],
        "stage": p["stage"],
        "bestStreak": p["bestStreak"],
    }
    sample_rows = [
        {"team": trial["team"], "state": my_guild},
        {"team": 2, "state": {
            "victories": 6,
            "village": {"hall": 3, "forge": 2, "tree": 3, "market": 2, "monument": 2},
            "roster": {
                "7a3f19c2": {"power": 1120, "level": 34, "job": "guardian", "weapon": "heartwood_blade", "stage": 52, "bestStreak": 9},
                "b4e08d11": {"power": 980, "level": 28, "job": "mage", "weapon": "stillmind_staff", "stage": 44, "bestStreak": 6},
                "c92d4a50": {"power": 860, "level": 23, "job": "ranger", "weapon": "", "stage": 36, "bestStreak": 4},
            },
        }},
        {"team": 3, "state": {
            "victories": 4,
            "village": {"hall": 2, "forge": 2, "tree": 2, "market": 1, "monument": 1},
            "roster": {
                "e51b7f03": {"power": 1240, "level": 41, "job": "warrior", "weapon": "dawnbreaker", "stage": 63, "bestStreak": 12},
                "f04a2c88": {"power": 890, "level": 25, "job": "healer", "weapon": "dewdrop_bow", "stage": 40, "bestStreak": 5},
            },
        }},
        {"team": 4, "state": {
            "victories": 2,
            "village": {"hall": 1, "forge": 1, "tree": 2, "market": 1, "monument": 0},
            "roster": {
                "9d103e7a": {"power": 720, "level": 18, "job": "ranger", "weapon": "", "stage": 27, "bestStreak": 3},
            },
        }},
    ]
    return build_rankings(sample_rows, trial["team"], p, my_guild, my_power)


app.mount("/vitalia", StaticFiles(directory=FRONT / "public/vitalia"))


class Action(BaseModel):
    action: str
    value: str = ""


def preview_html(version):
    return """<!doctype html><html lang="vi"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Vitalia • Chơi thử</title><link rel="stylesheet" href="/assets/style.css?v=BUILD_ID">
    <style>body{background:#05181b;color:#ffedc3;font:14px system-ui;margin:0 auto;padding:12px;max-width:1320px}
    .tools{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0 20px}
    .tools strong{margin-right:auto}.tools button{padding:10px 14px;min-height:42px;cursor:pointer;
    color:#fff0c9;border:2px solid #68858b;border-radius:7px;
    background:linear-gradient(#2a5360,#193644);box-shadow:0 3px #071723,inset 0 1px #ffffff30}
    .tools button:hover{border-color:#f4cb78;background:linear-gradient(#3a6d72,#245261)}
    .tools button:active{transform:translateY(2px);box-shadow:0 1px #071723}
    .tools button:focus-visible{outline:3px solid #ffeba4;outline-offset:3px}
    .tools button:disabled{opacity:.5;cursor:default}</style>
    <meta name="preview-version" content="BUILD_ID">
    <div id="root"></div><script type="module" src="/assets/demo.js?v=BUILD_ID"></script></html>""".replace("BUILD_ID", version)


@app.get("/", response_class=HTMLResponse)
def index():
    # The preview process holds the current game. Rebuilds must not restart it.
    page = app.state.preview_page.read_text(encoding="utf-8")
    return HTMLResponse(page, headers={"Cache-Control": "no-store"})


@app.post("/play")
async def command(body: Action, request: Request):
    if request.headers.get("origin") != f"http://127.0.0.1:{PORT}":
        raise HTTPException(403)
    trial = deepcopy(state)
    action = body.action
    if action == "tomorrow":
        trial["day"] = (date.fromisoformat(trial["day"]) + timedelta(days=1)).isoformat()
        trial.update(pause=False, trained=False, rest=True)
        play(trial, "sync")
        trial["player"]["xp"] += 100
        action = "sync"
    elif action in ("demoTrain", "demoBreak"):
        if action == "demoTrain":
            trial.update(trained=True, rest=False)
        else:
            trial["pause"] = True
        action = "sync"
    elif action == "simulate":
        trial["pause"] = True
        action, body.value = "quest", "focus"
    try:
        response = play(trial, action, body.value)
    except ValueError as exc:
        raise HTTPException(422) from exc
    trial.update(coins=response["coins"], revision=trial["revision"] + 1)
    state.update(trial)
    return {**response, "revision": trial["revision"]}


def build_preview(folder):
    folder = Path(folder)
    subprocess.run(["node", "--input-type=module", "-e", """
        import {build} from 'vite';
        import react from '@vitejs/plugin-react';
        await build({configFile:false,define:{'process.env.NODE_ENV': JSON.stringify('production')},publicDir:false,plugins:[react()],build:{
          outDir:process.argv[1],emptyOutDir:false,lib:{entry:'preview/vitalia.jsx',formats:['es'],
          fileName:()=> 'demo.js',cssFileName:'style'}
        }})
    """, str(folder)], cwd=FRONT, check=True)
    digest = sha256()
    for name in ("demo.js", "style.css"):
        digest.update((folder / name).read_bytes())
    version = digest.hexdigest()[:12]
    page = folder / "play.html"
    page.write_text(preview_html(version), encoding="utf-8")
    (folder / "version.txt").write_text(version, encoding="ascii")
    return page


if __name__ == "__main__":
    with TemporaryDirectory(prefix="vitalia-") as folder:
        app.state.preview_page = build_preview(folder)
        app.mount("/assets", StaticFiles(directory=folder))
        uvicorn.run(app, host="127.0.0.1", port=PORT)
