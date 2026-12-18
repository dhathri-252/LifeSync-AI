from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text

from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class ScamCheckLog(Base):
    """Audit log of scam/phishing safety checks (redacted preview only for privacy)."""

    __tablename__ = "scam_check_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    check_type = Column(String(16), nullable=False)  # 'sms' | 'email' | 'link'
    input_preview = Column(String(160), nullable=False)
    risk_score = Column(Integer, nullable=False)
    risk_level = Column(String(16), nullable=False)  # 'low' | 'medium' | 'high'
    reasons_json = Column(Text, default="[]", nullable=False)
    recommendations_json = Column(Text, default="[]", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
