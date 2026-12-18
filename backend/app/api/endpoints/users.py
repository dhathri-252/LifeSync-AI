from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.complaint import Complaint
from app.models.education import StudyTask
from app.models.health import WellnessCheckIn
from app.models.profile import UserProfile
from app.models.saved_resource import SavedResource
from app.models.user import User
from app.schemas.user import (
    SavedResourceCreate,
    SavedResourceOut,
    UserOut,
    UserProfileUpdate,
)

router = APIRouter()


@router.get("/profile", response_model=UserOut)
def get_profile(current_user: User = Depends(get_current_user)):
    """Get current user details and profile preferences."""
    return UserOut.model_validate(current_user)


@router.put("/profile", response_model=UserOut)
def update_profile(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update user display name, contact info, accessibility, and privacy preferences."""
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()

    profile = current_user.profile
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        db.flush()

    update_fields = payload.model_dump(exclude={"full_name"}, exclude_unset=True)
    for field, value in update_fields.items():
        setattr(profile, field, value.strip() if isinstance(value, str) else value)

    db.commit()
    db.refresh(current_user)
    return UserOut.model_validate(current_user)


@router.get("/saved", response_model=List[SavedResourceOut])
def list_saved_resources(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List resources bookmarked by the current user."""
    return (
        db.query(SavedResource)
        .filter(SavedResource.user_id == current_user.id)
        .order_by(SavedResource.created_at.desc())
        .all()
    )


@router.post("/saved", response_model=SavedResourceOut, status_code=status.HTTP_201_CREATED)
def save_resource(
    payload: SavedResourceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Bookmark a resource; returns existing record if already saved."""
    existing = (
        db.query(SavedResource)
        .filter(
            SavedResource.user_id == current_user.id,
            SavedResource.module == payload.module,
            SavedResource.resource_id == payload.resource_id,
        )
        .first()
    )
    if existing:
        return existing

    item = SavedResource(
        user_id=current_user.id,
        module=payload.module.strip(),
        resource_id=payload.resource_id.strip(),
        title=payload.title.strip(),
        summary=payload.summary.strip(),
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/saved/{saved_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_saved_resource(
    saved_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove a saved bookmark owned by the current user."""
    item = (
        db.query(SavedResource)
        .filter(SavedResource.id == saved_id, SavedResource.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved item not found.")
    db.delete(item)
    db.commit()


@router.get("/activity")
def get_activity_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return user activity counts across platform modules."""
    return {
        "complaints_count": db.query(Complaint).filter(Complaint.user_id == current_user.id).count(),
        "saved_count": db.query(SavedResource).filter(SavedResource.user_id == current_user.id).count(),
        "checkins_count": db.query(WellnessCheckIn).filter(WellnessCheckIn.user_id == current_user.id).count(),
        "study_tasks_count": db.query(StudyTask).filter(StudyTask.user_id == current_user.id).count(),
    }
