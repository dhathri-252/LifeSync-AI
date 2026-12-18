from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.health import WellnessCheckIn
from app.models.user import User
from app.schemas.health import (
    SymptomGuideRequest,
    SymptomGuideResponse,
    WellnessCheckInCreate,
    WellnessCheckInOut,
)
from app.services.knowledge_base import HEALTH_RESOURCES, HEALTHCARE_DIRECTORY

router = APIRouter()

RED_FLAG_KEYWORDS = (
    "chest pain",
    "shortness of breath",
    "difficulty breathing",
    "unconscious",
    "fainting",
    "slurred speech",
    "severe bleeding",
    "suicidal",
    "seizure",
)


@router.get("/resources")
def list_health_resources(category: Optional[str] = Query(default=None)):
    """Return curated general health and wellness guides."""
    if category and category.lower() != "all":
        return [r for r in HEALTH_RESOURCES if r["category"].lower() == category.lower()]
    return HEALTH_RESOURCES


@router.get("/directory")
def list_healthcare_directory(q: Optional[str] = Query(default=None)):
    """Return searchable local and telehealth clinic directory."""
    if not q:
        return HEALTHCARE_DIRECTORY
    needle = q.strip().lower()
    return [
        entry
        for entry in HEALTHCARE_DIRECTORY
        if needle in entry["name"].lower()
        or needle in entry["type"].lower()
        or any(needle in s.lower() for s in entry["services"])
    ]


@router.post("/symptom-guide", response_model=SymptomGuideResponse)
def evaluate_symptom_guide(payload: SymptomGuideRequest):
    """Provide non-diagnostic triage guidance and clear red-flag escalation."""
    lower = payload.symptoms.lower()
    red_flags = [
        "Chest pain, pressure, or shortness of breath",
        "Sudden weakness, confusion, or difficulty speaking",
        "High fever (>39.4°C / 103°F) or severe persistent pain",
    ]

    if any(term in lower for term in RED_FLAG_KEYWORDS):
        return SymptomGuideResponse(
            urgency_level="urgent_care",
            summary=(
                "Your description mentions a potential warning sign. Please seek immediate medical "
                "evaluation or call 911 / your local emergency number right away."
            ),
            self_care_steps=[
                "Stop strenuous activity and sit or lie down safely.",
                "If alone, alert a nearby family member, neighbor, or emergency dispatcher.",
                "Keep your medication list and ID accessible for responders.",
            ],
            red_flags=red_flags,
            disclaimer="Informational triage only — never a substitute for emergency or physician care.",
        )

    if payload.duration_days >= 4 or any(w in lower for w in ("fever", "infection", "rash", "ear", "migraine", "dizzy")):
        return SymptomGuideResponse(
            urgency_level="schedule_visit",
            summary=(
                "Because symptoms have persisted or involve fever/localized discomfort, scheduling a "
                "visit with a primary care clinic or calling the 24/7 Nurse Triage Line is recommended."
            ),
            self_care_steps=[
                "Rest and maintain steady hydration with water or oral rehydration fluids.",
                "Track temperature and symptom changes with timestamps for your clinician.",
                "Avoid mixing over-the-counter medications without checking active ingredients.",
            ],
            red_flags=red_flags,
            disclaimer="Informational guidance only — consult a licensed healthcare provider for diagnosis.",
        )

    return SymptomGuideResponse(
        urgency_level="self_care",
        summary=(
            "Based on your input, supportive home self-care and rest are reasonable first steps while "
            "monitoring how you feel over the next 24-48 hours."
        ),
        self_care_steps=[
            "Prioritize sleep, gentle fluids, and light balanced meals.",
            "Take short breaks from screens and monitor if symptoms worsen.",
            "Contact a healthcare clinic if symptoms persist beyond 3 days or escalate.",
        ],
        red_flags=red_flags,
        disclaimer="Informational guidance only — consult a licensed healthcare provider for diagnosis.",
    )


@router.get("/checkins", response_model=List[WellnessCheckInOut])
def list_wellness_checkins(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List personal daily wellness check-ins for the current user."""
    return (
        db.query(WellnessCheckIn)
        .filter(WellnessCheckIn.user_id == current_user.id)
        .order_by(WellnessCheckIn.created_at.desc())
        .limit(20)
        .all()
    )


@router.post("/checkins", response_model=WellnessCheckInOut, status_code=status.HTTP_201_CREATED)
def create_wellness_checkin(
    payload: WellnessCheckInCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Log a new wellness check-in (mood, sleep, hydration)."""
    checkin = WellnessCheckIn(
        user_id=current_user.id,
        mood_score=payload.mood_score,
        sleep_hours=payload.sleep_hours,
        water_glasses=payload.water_glasses,
        notes=payload.notes.strip(),
    )
    db.add(checkin)
    db.commit()
    db.refresh(checkin)
    return checkin
