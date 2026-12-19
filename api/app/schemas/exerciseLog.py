from pydantic import BaseModel, Field
from datetime import datetime

class exerciseLog(BaseModel):
    exercise_id: str = Field(..., min_length=1, max_length=128)
    session_id: str | None = Field(None, max_length=64)
    completed_at: datetime | None = None
    reward_coins: int | None = Field(None, ge=0, le=10)


class TrainingProgress(BaseModel):
    exercise_id: str = Field(min_length=1, max_length=128)
    session_id: str | None = Field(None, max_length=64)
    elapsed: int = Field(ge=0, le=86400)
