import json
from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.ai.scam_detector import analyze_scam_content
from app.api.deps import get_current_user, get_optional_user
from app.core.database import get_db
from app.models.safety import ScamCheckLog
from app.models.user import User
from app.schemas.safety import ScamAnalyzeRequest, ScamAnalyzeResponse, ScamHistoryOut, ScamReason
from app.services.knowledge_base import SAFETY_TIPS

router = APIRouter()


@router.post("/analyze", response_model=ScamAnalyzeResponse)
def analyze_scam(
    payload: ScamAnalyzeRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Analyze suspicious SMS, email, or URL with explainable scam indicators."""
    result = analyze_scam_content(payload.check_type, payload.content, payload.sender)

    save_history = True
    if current_user and current_user.profile:
        save_history = current_user.profile.privacy_save_history

    if save_history:
        preview = payload.content.strip().replace("\n", " ")[:120]
        if len(payload.content.strip()) > 120:
            preview += "..."
        db.add(
            ScamCheckLog(
                user_id=current_user.id if current_user else None,
                check_type=payload.check_type,
                input_preview=preview,
                risk_score=result.risk_score,
                risk_level=result.risk_level,
                reasons_json=json.dumps([r.model_dump() for r in result.reasons]),
                recommendations_json=json.dumps(result.recommendations),
            )
        )
        db.commit()

    return result


@router.get("/history", response_model=List[ScamHistoryOut])
def get_scan_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return recent scam check history for the authenticated user."""
    logs = (
        db.query(ScamCheckLog)
        .filter(ScamCheckLog.user_id == current_user.id)
        .order_by(ScamCheckLog.created_at.desc())
        .limit(15)
        .all()
    )
    items: List[ScamHistoryOut] = []
    for log in logs:
        reasons_raw = json.loads(log.reasons_json or "[]")
        items.append(
            ScamHistoryOut(
                id=log.id,
                check_type=log.check_type,
                input_preview=log.input_preview,
                risk_score=log.risk_score,
                risk_level=log.risk_level,
                reasons=[ScamReason(**r) for r in reasons_raw],
                created_at=log.created_at,
            )
        )
    return items


@router.get("/tips")
def get_safety_tips():
    """Return practical anti-scam and digital safety tips."""
    return {"tips": SAFETY_TIPS}
