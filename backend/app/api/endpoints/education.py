from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.education import StudyTask
from app.models.user import User
from app.schemas.education import StudyTaskCreate, StudyTaskOut, StudyTaskUpdate
from app.services.knowledge_base import EDUCATION_RESOURCES, STUDY_TIPS

router = APIRouter()


@router.get("/resources")
def list_education_resources(
    subject: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
):
    """Return curated learning resources filtered by subject or search query."""
    items = EDUCATION_RESOURCES
    if subject and subject.lower() != "all":
        items = [r for r in items if r["subject"].lower() == subject.lower()]
    if q:
        needle = q.strip().lower()
        items = [
            r
            for r in items
            if needle in r["title"].lower()
            or needle in r["summary"].lower()
            or needle in r["subject"].lower()
        ]
    return items


@router.get("/study-tips")
def list_study_tips():
    """Return evidence-based study strategies."""
    return STUDY_TIPS


@router.get("/plan", response_model=List[StudyTaskOut])
def list_study_tasks(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List personal study plan tasks for the authenticated user."""
    return (
        db.query(StudyTask)
        .filter(StudyTask.user_id == current_user.id)
        .order_by(StudyTask.completed.asc(), StudyTask.created_at.desc())
        .all()
    )


@router.post("/plan", response_model=StudyTaskOut, status_code=status.HTTP_201_CREATED)
def create_study_task(
    payload: StudyTaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Add a new study plan task."""
    task = StudyTask(
        user_id=current_user.id,
        title=payload.title.strip(),
        subject=payload.subject.strip(),
        notes=payload.notes.strip(),
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.patch("/plan/{task_id}", response_model=StudyTaskOut)
def update_study_task(
    task_id: int,
    payload: StudyTaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update completion state, title, subject, or notes of a study task."""
    task = (
        db.query(StudyTask)
        .filter(StudyTask.id == task_id, StudyTask.user_id == current_user.id)
        .first()
    )
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study task not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, field, value.strip() if isinstance(value, str) else value)

    db.commit()
    db.refresh(task)
    return task


@router.delete("/plan/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_study_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a study task owned by the authenticated user."""
    task = (
        db.query(StudyTask)
        .filter(StudyTask.id == task_id, StudyTask.user_id == current_user.id)
        .first()
    )
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study task not found.")
    db.delete(task)
    db.commit()
