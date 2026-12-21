import re
from pydantic import BaseModel, EmailStr, Field, field_validator


class Handle(BaseModel):
    username: str = Field(pattern=r"^[a-zA-Z0-9_]{3,24}$")

    @field_validator("username")
    @classmethod
    def normalize(cls, value):
        if value.lower() in {"admin", "support", "system", "vitalab", "vitalia", "moderator"}:
            raise ValueError("reserved")
        return value.lower()


class Password(BaseModel):
    password: str = Field(min_length=12, max_length=256, repr=False)

    @field_validator("password")
    @classmethod
    def strength(cls, value):
        if not all(re.search(pattern, value) for pattern in ("[A-Z]", "[a-z]", "[0-9]", r"[^\w\s]|_")):
            raise ValueError("password_policy")
        return value


class signUp(Handle, Password):
    email: EmailStr
    captcha: str = Field("", max_length=2048, repr=False)
