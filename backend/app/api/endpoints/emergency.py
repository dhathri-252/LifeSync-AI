from typing import Optional
from fastapi import APIRouter, Query

from app.services.knowledge_base import (
    DISASTER_CHECKLISTS,
    EMERGENCY_CONTACTS,
    FIRST_AID_GUIDES,
)

router = APIRouter()


@router.get("/contacts")
def list_emergency_contacts(category: Optional[str] = Query(default=None)):
    """Return verified emergency and helpline contacts."""
    if category and category.lower() != "all":
        return [c for c in EMERGENCY_CONTACTS if c["category"].lower() == category.lower()]
    return EMERGENCY_CONTACTS


@router.get("/first-aid")
def list_first_aid_guides():
    """Return step-by-step first-aid instructions."""
    return FIRST_AID_GUIDES


@router.get("/guides")
def list_emergency_guides():
    """Return disaster preparedness checklists and safety guides."""
    return DISASTER_CHECKLISTS
