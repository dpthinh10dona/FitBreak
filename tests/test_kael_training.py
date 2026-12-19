from pathlib import Path
import sys

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "api"))
from app.router import exercise
from app.services import training


@pytest.fixture
def workout(monkeypatch):
    now = [1000]
    awards = []
    monkeypatch.setattr(training, "_redis", None)
    monkeypatch.setattr(training, "IS_PRODUCTION", False)
    monkeypatch.setattr(training, "_local", {})
    monkeypatch.setattr(training, "time", lambda: now[0])
    monkeypatch.setattr(exercise, "game_transaction", lambda *a, **kw: awards.append(kw["p_exercise"]))
    app = FastAPI()
    app.include_router(exercise.router)
    app.dependency_overrides[exercise.token_authorization] = lambda: SimpleNamespace(user_id="alice")
    return TestClient(app), now, awards


def test_kael_requires_all_twenty_minutes(workout):
    client, now, awards = workout
    body = {"exercise_id": "LISS"}
    assert client.post("/exercises-log", json=body).status_code == 409
    route = "/exercises-log/training"
    session = client.post(route, json={**body, "elapsed": 0}).json()
    assert session["duration"] == 1200
    body["session_id"] = session["session_id"]
    assert client.post(route, json={**body, "elapsed": 1200}).json()["seconds"] == 0
    for seconds in range(10, 1201, 10):
        now[0] += 10
        if seconds == 600:
            now[0] += 180  # Paused, no progress submitted.
        assert client.post("/exercises-log", json=body).status_code == 409
        assert client.post(route, json={**body, "elapsed": seconds}).json()["seconds"] == seconds
    assert not awards
    assert client.post("/exercises-log", json={**body, "exercise_id": "Walking"}).status_code == 409
    assert client.post("/exercises-log", json=body).status_code == 200
    assert awards == ["LISS"]


def test_old_or_idle_session_is_not_a_workout(workout):
    client, now, awards = workout
    route = "/exercises-log/training"
    data = {"exercise_id": "LISS", "elapsed": 0}
    session = client.post(route, json=data).json()
    now[0] += 1200
    old = {**data, "session_id": session["session_id"], "elapsed": 1200}
    assert client.post(route, json=old).json()["seconds"] <= 15
    assert client.post("/exercises-log", json=old).status_code == 409
    client.post(route, json=data)
    assert client.post(route, json=old).status_code == 409
    assert not awards
    assert client.post("/exercises-log", json={"exercise_id": "mini_break_task"}).status_code == 200
    assert awards == ["mini_break_task"]
