from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class UserProfile(Base):
    """Extended user preferences, emergency contact, accessibility and privacy settings."""

    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    phone = Column(String(32), default="", nullable=False)
    location = Column(String(120), default="", nullable=False)
    language = Column(String(16), default="en", nullable=False)
    emergency_contact_name = Column(String(120), default="", nullable=False)
    emergency_contact_phone = Column(String(32), default="", nullable=False)
    accessibility_high_contrast = Column(Boolean, default=False, nullable=False)
    accessibility_large_text = Column(Boolean, default=False, nullable=False)
    privacy_share_location = Column(Boolean, default=False, nullable=False)
    privacy_save_history = Column(Boolean, default=True, nullable=False)
    bio = Column(Text, default="", nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="profile")
