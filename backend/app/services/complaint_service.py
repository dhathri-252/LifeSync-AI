import random
import string
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.complaint import Complaint
from app.models.complaint_update import ComplaintUpdate
from app.models.notification import Notification
from app.models.user import User
from app.schemas.complaint import ComplaintCreate, ComplaintStatusUpdate


def _generate_tracking_code(db: Session) -> str:
    """Generate a unique human-friendly tracking code like LS-2026-4829."""
    for _ in range(15):
        digits = "".join(random.choices(string.digits, k=4))
        code = f"LS-2026-{digits}"
        if not db.query(Complaint).filter(Complaint.tracking_code == code).first():
            return code
    return f"LS-2026-{''.join(random.choices(string.digits, k=6))}"


def create_complaint(
    db: Session,
    payload: ComplaintCreate,
    current_user: Optional[User] = None,
) -> Complaint:
    """Persist a new community complaint with its initial timeline entry."""
    reporter = (
        payload.reporter_name.strip()
        if payload.reporter_name and payload.reporter_name.strip()
        else (current_user.full_name if current_user else "Community Member")
    )
    tracking_code = _generate_tracking_code(db)
    complaint = Complaint(
        tracking_code=tracking_code,
        user_id=current_user.id if current_user else None,
        reporter_name=reporter,
        title=payload.title.strip(),
        description=payload.description.strip(),
        category=payload.category.strip(),
        location=payload.location.strip(),
        priority=payload.priority,
        status="open",
        upvotes=1,
    )
    db.add(complaint)
    db.flush()

    db.add(
        ComplaintUpdate(
            complaint_id=complaint.id,
            status="open",
            note="Issue logged and assigned tracking code " + tracking_code + ".",
            updated_by=reporter,
        )
    )
    if current_user and not current_user.is_guest:
        db.add(
            Notification(
                user_id=current_user.id,
                title=f"Issue Logged: {tracking_code}",
                message=f"Your report '{complaint.title}' has been submitted for community review.",
                category="community",
            )
        )

    db.commit()
    db.refresh(complaint)
    return complaint


def update_complaint_status(
    db: Session,
    complaint_id: int,
    payload: ComplaintStatusUpdate,
    actor_name: str = "Civic Support",
) -> Complaint:
    """Update complaint status and append a timeline note."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found.",
        )

    complaint.status = payload.status
    db.add(
        ComplaintUpdate(
            complaint_id=complaint.id,
            status=payload.status,
            note=payload.note.strip(),
            updated_by=(payload.updated_by or actor_name).strip(),
        )
    )
    if complaint.user_id:
        db.add(
            Notification(
                user_id=complaint.user_id,
                title=f"Update on {complaint.tracking_code}",
                message=f"Status changed to '{payload.status.replace('_', ' ')}': {payload.note.strip()}",
                category="community",
            )
        )

    db.commit()
    db.refresh(complaint)
    return complaint
