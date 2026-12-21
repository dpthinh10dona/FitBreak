from pydantic import BaseModel, Field


class logIn(BaseModel):
    identifier: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=256, repr=False)
    captcha: str = Field("", max_length=2048, repr=False)
