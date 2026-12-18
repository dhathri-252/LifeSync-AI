from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class WellnessCheckIn(Base):
    """Daily personal wellness log (mood, sleep, hydration)."""

    __tablename__ = "wellness_checkins"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    mood_score = Column(Integer, nullable=False)  # 1-5
    sleep_hours = Column(Float, nullable=False)
    water_glasses = Column(Integer, nullable=False)
    notes = Column(Text, default="", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    user = relationship("User", back_populates="wellness_checkins")
