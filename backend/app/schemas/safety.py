from datetime import datetime
from typing import List, Literal
from pydantic import BaseModel, ConfigDict, Field

CheckType = Literal["sms", "email", "link"]


class ScamAnalyzeRequest(BaseModel):
    check_type: CheckType
    content: str = Field(..., min_length=3, max_length=4000)
    sender: str = Field(default="", max_length=200)


class ScamReason(BaseModel):
    signal: str
    severity: Literal["low", "medium", "high"]
    explanation: str


class ScamAnalyzeResponse(BaseModel):
    check_type: CheckType
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: Literal["low", "medium", "high"]
    verdict: str
    reasons: List[ScamReason]
    recommendations: List[str]
    highlighted_keywords: List[str]


class ScamHistoryOut(BaseModel):
    id: int
    check_type: str
    input_preview: str
    risk_score: int
    risk_level: str
    reasons: List[ScamReason]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
