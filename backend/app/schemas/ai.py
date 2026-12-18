from datetime import datetime
from typing import List
from pydantic import BaseModel, Field


class SuggestedAction(BaseModel):
    label: str
    route: str


class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: str = Field(default="default", min_length=1, max_length=64)


class AIChatResponse(BaseModel):
    reply: str
    intent: str
    source: str
    confidence: float
    suggested_actions: List[SuggestedAction]
    disclaimer: str = ""
    session_id: str


class AIChatHistoryItem(BaseModel):
    id: int
    role: str
    content: str
    intent: str
    source: str
    suggested_actions: List[SuggestedAction]
    created_at: datetime
