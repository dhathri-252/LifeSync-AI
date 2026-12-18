from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field

ComplaintStatus = Literal["open", "in_review", "in_progress", "resolved"]
ComplaintPriority = Literal["low", "medium", "high", "urgent"]


class ComplaintCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=180)
    description: str = Field(..., min_length=10, max_length=2000)
    category: str = Field(..., min_length=2, max_length=64)
    location: str = Field(..., min_length=3, max_length=180)
    priority: ComplaintPriority = "medium"
    reporter_name: Optional[str] = Field(default=None, max_length=120)


class ComplaintStatusUpdate(BaseModel):
    status: ComplaintStatus
    note: str = Field(..., min_length=3, max_length=500)
    updated_by: Optional[str] = Field(default=None, max_length=120)


class ComplaintUpdateOut(BaseModel):
    id: int
    status: str
    note: str
    updated_by: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ComplaintOut(BaseModel):
    id: int
    tracking_code: str
    reporter_name: str
    title: str
    description: str
    category: str
    location: str
    priority: str
    status: str
    upvotes: int
    created_at: datetime
    updated_at: datetime
    updates: List[ComplaintUpdateOut] = []

    model_config = ConfigDict(from_attributes=True)


class CommunityStatsOut(BaseModel):
    total: int
    open: int
    in_review: int
    in_progress: int
    resolved: int
    by_category: dict[str, int]
