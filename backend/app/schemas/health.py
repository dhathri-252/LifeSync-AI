from datetime import datetime
from typing import List
from pydantic import BaseModel, ConfigDict, Field


class SymptomGuideRequest(BaseModel):
    symptoms: str = Field(..., min_length=3, max_length=1000)
    duration_days: int = Field(default=1, ge=0, le=365)
    age_group: str = Field(default="adult", max_length=32)


class SymptomGuideResponse(BaseModel):
    urgency_level: str  # "self_care" | "schedule_visit" | "urgent_care"
    summary: str
    self_care_steps: List[str]
    red_flags: List[str]
    disclaimer: str


class WellnessCheckInCreate(BaseModel):
    mood_score: int = Field(..., ge=1, le=5)
    sleep_hours: float = Field(..., ge=0.0, le=24.0)
    water_glasses: int = Field(..., ge=0, le=30)
    notes: str = Field(default="", max_length=500)


class WellnessCheckInOut(BaseModel):
    id: int
    mood_score: int
    sleep_hours: float
    water_glasses: int
    notes: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
