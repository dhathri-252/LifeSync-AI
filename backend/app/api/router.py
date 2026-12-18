from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_optional_user
from app.api.endpoints import (
    ai,
    auth,
    community,
    education,
    emergency,
    health,
    notifications,
    safety,
    users,
)
from app.core.database import get_db
from app.models.complaint import Complaint
from app.models.safety import ScamCheckLog
from app.models.user import User
from app.services.knowledge_base import (
    EDUCATION_RESOURCES,
    EMERGENCY_CONTACTS,
    FIRST_AID_GUIDES,
    HEALTHCARE_DIRECTORY,
    HEALTH_RESOURCES,
    SAFETY_TIPS,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users & Profile"])
api_router.include_router(health.router, prefix="/health", tags=["Health"])
api_router.include_router(education.router, prefix="/education", tags=["Education"])
api_router.include_router(community.router, prefix="/community", tags=["Community"])
api_router.include_router(safety.router, prefix="/safety", tags=["Safety"])
api_router.include_router(emergency.router, prefix="/emergency", tags=["Emergency"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI Assistant"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])


@api_router.get("/dashboard/summary", tags=["Dashboard"])
def get_dashboard_summary(
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Return live dashboard widgets data: community updates, safety stats, emergency preview."""
    recent_complaints = (
        db.query(Complaint).order_by(Complaint.created_at.desc()).limit(4).all()
    )
    total_complaints = db.query(Complaint).count()
    resolved_complaints = db.query(Complaint).filter(Complaint.status == "resolved").count()
    total_scans = db.query(ScamCheckLog).count()
    high_risk_scans = db.query(ScamCheckLog).filter(ScamCheckLog.risk_level == "high").count()

    return {
        "community_updates": [
            {
                "id": c.id,
                "tracking_code": c.tracking_code,
                "title": c.title,
                "category": c.category,
                "status": c.status,
                "location": c.location,
                "upvotes": c.upvotes,
            }
            for c in recent_complaints
        ],
        "stats": {
            "total_complaints": total_complaints,
            "resolved_complaints": resolved_complaints,
            "total_safety_scans": total_scans,
            "high_risk_detected": high_risk_scans,
        },
        "safety_tips": SAFETY_TIPS[:3],
        "emergency_contacts": EMERGENCY_CONTACTS[:3],
        "user": {
            "authenticated": current_user is not None,
            "full_name": current_user.full_name if current_user else "Guest",
            "is_guest": current_user.is_guest if current_user else True,
        },
    }


@api_router.get("/search", tags=["Search"])
def global_search(
    q: str = Query(..., min_length=1, max_length=120),
    db: Session = Depends(get_db),
):
    """Search across Health, Education, Community complaints, Safety, and Emergency resources."""
    needle = q.strip().lower()
    results = []

    for item in HEALTH_RESOURCES:
        if needle in item["title"].lower() or needle in item["summary"].lower():
            results.append(
                {
                    "module": "Health",
                    "title": item["title"],
                    "subtitle": item["summary"],
                    "route": "/health",
                }
            )

    for clinic in HEALTHCARE_DIRECTORY:
        if needle in clinic["name"].lower() or needle in clinic["type"].lower():
            results.append(
                {
                    "module": "Health Directory",
                    "title": clinic["name"],
                    "subtitle": f"{clinic['type']} • {clinic['phone']}",
                    "route": "/health",
                }
            )

    for item in EDUCATION_RESOURCES:
        if needle in item["title"].lower() or needle in item["summary"].lower() or needle in item["subject"].lower():
            results.append(
                {
                    "module": "Education",
                    "title": item["title"],
                    "subtitle": f"{item['subject']} • {item['summary']}",
                    "route": "/education",
                }
            )

    for contact in EMERGENCY_CONTACTS:
        if needle in contact["name"].lower() or needle in contact["description"].lower() or needle in contact["number"].lower():
            results.append(
                {
                    "module": "Emergency",
                    "title": f"{contact['name']} ({contact['number']})",
                    "subtitle": contact["description"],
                    "route": "/emergency",
                }
            )

    for guide in FIRST_AID_GUIDES:
        if needle in guide["title"].lower():
            results.append(
                {
                    "module": "First Aid",
                    "title": guide["title"],
                    "subtitle": guide["steps"][0],
                    "route": "/emergency",
                }
            )

    complaints = (
        db.query(Complaint)
        .filter(
            (Complaint.title.ilike(f"%{q.strip()}%"))
            | (Complaint.category.ilike(f"%{q.strip()}%"))
            | (Complaint.location.ilike(f"%{q.strip()}%"))
            | (Complaint.tracking_code.ilike(f"%{q.strip()}%"))
        )
        .limit(5)
        .all()
    )
    for c in complaints:
        results.append(
            {
                "module": "Community",
                "title": f"[{c.tracking_code}] {c.title}",
                "subtitle": f"{c.category} • {c.location} • Status: {c.status.replace('_', ' ')}",
                "route": "/community",
            }
        )

    if any(k in needle for k in ("scam", "phishing", "spam", "sms", "link", "fraud")):
        results.append(
            {
                "module": "Safety",
                "title": "Explainable Scam & Phishing Checker",
                "subtitle": "Scan suspicious SMS, emails, or URLs with clear risk explanations.",
                "route": "/safety",
            }
        )

    return {"query": q, "count": len(results), "results": results[:20]}
