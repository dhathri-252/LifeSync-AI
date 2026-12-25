from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class StudyTaskCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(..., min_length=2, max_length=180)
    subject: str = Field(default="General", min_length=2, max_length=64)
    notes: str = Field(default="", max_length=500)


class StudyTaskUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: Optional[str] = Field(default=None, min_length=2, max_length=180)
    subject: Optional[str] = Field(default=None, min_length=2, max_length=64)
    completed: Optional[bool] = None
    notes: Optional[str] = Field(default=None, max_length=500)


class StudyTaskOut(BaseModel):
    id: int
    title: str
    subject: str
    completed: bool
    notes: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
