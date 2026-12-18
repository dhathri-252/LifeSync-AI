from collections import Counter
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_optional_user
from app.core.database import get_db
from app.models.complaint import Complaint
from app.models.user import User
from app.schemas.complaint import (
    CommunityStatsOut,
    ComplaintCreate,
    ComplaintOut,
    ComplaintStatusUpdate,
)
from app.services.complaint_service import create_complaint, update_complaint_status

router = APIRouter()


@router.get("/stats", response_model=CommunityStatsOut)
def get_community_stats(db: Session = Depends(get_db)):
    """Aggregate status and category statistics for community issues."""
    complaints = db.query(Complaint).all()
    status_counts = Counter(c.status for c in complaints)
    category_counts = Counter(c.category for c in complaints)
    return CommunityStatsOut(
        total=len(complaints),
        open=status_counts.get("open", 0),
        in_review=status_counts.get("in_review", 0),
        in_progress=status_counts.get("in_progress", 0),
        resolved=status_counts.get("resolved", 0),
        by_category=dict(category_counts),
    )


@router.get("/complaints", response_model=List[ComplaintOut])
def list_complaints(
    category: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    """List community complaints with optional category, status, and keyword filters."""
    query = db.query(Complaint)
    if category and category.lower() != "all":
        query = query.filter(Complaint.category.ilike(category.strip()))
    if status_filter and status_filter.lower() != "all":
        query = query.filter(Complaint.status == status_filter.strip().lower())
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Complaint.title.ilike(pattern),
                Complaint.description.ilike(pattern),
                Complaint.location.ilike(pattern),
                Complaint.tracking_code.ilike(pattern),
            )
        )
    return query.order_by(Complaint.created_at.desc()).all()


@router.post("/complaints", response_model=ComplaintOut, status_code=status.HTTP_201_CREATED)
def submit_complaint(
    payload: ComplaintCreate,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Submit a new civic complaint (works for signed-in users and guests)."""
    return create_complaint(db, payload, current_user)


@router.get("/complaints/track/{tracking_code}", response_model=ComplaintOut)
def track_complaint_by_code(tracking_code: str, db: Session = Depends(get_db)):
    """Look up a specific complaint and its timeline by tracking code."""
    complaint = (
        db.query(Complaint)
        .filter(Complaint.tracking_code == tracking_code.strip().upper())
        .first()
    )
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No complaint found with tracking code '{tracking_code}'.",
        )
    return complaint


@router.get("/complaints/{complaint_id}", response_model=ComplaintOut)
def get_complaint(complaint_id: int, db: Session = Depends(get_db)):
    """Fetch a single complaint by numeric ID."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")
    return complaint


@router.patch("/complaints/{complaint_id}/status", response_model=ComplaintOut)
def patch_complaint_status(
    complaint_id: int,
    payload: ComplaintStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Advance complaint status and append an audit update."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Community status updates require an administrator account.",
        )
    actor = current_user.full_name
    return update_complaint_status(db, complaint_id, payload, actor_name=actor)


@router.post("/complaints/{complaint_id}/upvote", response_model=ComplaintOut)
def upvote_complaint(complaint_id: int, db: Session = Depends(get_db)):
    """Upvote a community issue to signal neighborhood priority."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")
    complaint.upvotes += 1
    db.commit()
    db.refresh(complaint)
    return complaint
