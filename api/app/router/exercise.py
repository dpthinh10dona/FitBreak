from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.token_authorization import tokenAuthorization, token_authorization
from app.schemas.exerciseLog import exerciseLog, TrainingProgress
from app.services.training import training_progress
from app.services.game_transactions import game_transaction
from app.services.schedule_service import DF_EXERCISES_CACHE

router = APIRouter()
EXERCISES = DF_EXERCISES_CACHE.fillna("").to_dict("records")
EXERCISE_SECONDS = {row["exercise"]: int(row["time_need"] * 60) for row in EXERCISES}
FITBREAK_TIMEZONE = ZoneInfo("Asia/Ho_Chi_Minh")


@router.get("/get-exercises")
def get_exercises(
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    _auth: tokenAuthorization = Depends(token_authorization),
):
    return [{"id": index + 1, **row} for index, row in enumerate(EXERCISES[offset:offset + limit], offset)]


@router.get("/get-exercises/{exercise_id}")
def get_exercise(exercise_id: int, _auth: tokenAuthorization = Depends(token_authorization)):
    if not 1 <= exercise_id <= len(EXERCISES):
        raise HTTPException(status_code=404, detail="Không tìm thấy bài tập.")
    return {"id": exercise_id, **EXERCISES[exercise_id - 1]}


@router.get("/exercises-log/today")
def get_exercises_today(token: tokenAuthorization = Depends(token_authorization)):
    today = datetime.now(FITBREAK_TIMEZONE).date()
    start = datetime.combine(today, time.min, tzinfo=FITBREAK_TIMEZONE)
    end = start + timedelta(days=1)
    try:
        response = token.client.table("exercise_logs").select("exercise_id").eq(
            "user_id", token.user_id
        ).gte("completed_at", start.isoformat()).lt("completed_at", end.isoformat()).execute()
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Chưa thể tải bài tập đã hoàn thành.") from exc
    return {"date": today.isoformat(), "exercise_ids": sorted({row["exercise_id"] for row in response.data or []})}


def duration_for(name):
    if not EXERCISE_SECONDS.get(name):
        raise HTTPException(422, "Bài tập không có trong danh mục.")
    return EXERCISE_SECONDS[name]


@router.post("/exercises-log/training")
def train(data: TrainingProgress, token: tokenAuthorization = Depends(token_authorization)):
    return training_progress(token.user_id, datetime.now(FITBREAK_TIMEZONE).date(),
                             data.exercise_id, duration_for(data.exercise_id), data.session_id, data.elapsed)


@router.post("/exercises-log")
def log_exercise(data: exerciseLog, token: tokenAuthorization = Depends(token_authorization)):
    if data.exercise_id != "mini_break_task":
        training_progress(token.user_id, datetime.now(FITBREAK_TIMEZONE).date(),
                          data.exercise_id, duration_for(data.exercise_id), data.session_id, finish=True)
    return game_transaction("fitbreak_log_exercise", token.user_id, p_exercise=data.exercise_id)
