from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.complaint import Complaint
from app.models.complaint_update import ComplaintUpdate
from app.models.notification import Notification
from app.models.profile import UserProfile
from app.models.user import User


def seed_database(db: Session, seed_demo_user: bool = True) -> None:
    """Seed initial demo user and realistic community complaints idempotently."""
    demo_email = "demo@lifesync.ai"
    demo_user = None
    if seed_demo_user:
        demo_user = db.query(User).filter(User.email == demo_email).first()
    if seed_demo_user and not demo_user:
        demo_user = User(
            email=demo_email,
            full_name="Alex Rivera",
            hashed_password=hash_password("LifeSyncDemo123!"),
            is_active=True,
            is_guest=False,
            role="admin",
        )
        db.add(demo_user)
        db.flush()

        db.add(
            UserProfile(
                user_id=demo_user.id,
                location="Downtown District",
                language="en",
                emergency_contact_name="Jordan Rivera",
                emergency_contact_phone="+1-555-0199",
                bio="Community volunteer using LifeSync AI for local updates and learning.",
            )
        )
        db.add(
            Notification(
                user_id=demo_user.id,
                title="Welcome to LifeSync AI",
                message="Your everyday assistant, safety scanner, and civic tracker are ready.",
                category="system",
                is_read=False,
            )
        )

    if db.query(Complaint).count() == 0:
        sample_complaints = [
            {
                "tracking_code": "LS-2026-1001",
                "user_id": demo_user.id if demo_user else None,
                "reporter_name": "Alex Rivera",
                "title": "Streetlight outage near Oak Avenue crosswalk",
                "description": (
                    "Three consecutive streetlights near Oak Ave & 4th St have been out for "
                    "four nights, making evening pedestrian crossings unsafe."
                ),
                "category": "Infrastructure",
                "location": "Oak Ave & 4th St",
                "priority": "high",
                "status": "in_progress",
                "upvotes": 14,
                "updates": [
                    ("open", "Issue submitted via LifeSync Community Tracker.", "Alex Rivera"),
                    (
                        "in_review",
                        "Verified by municipal electrical inspection team.",
                        "City Works Dispatch",
                    ),
                    (
                        "in_progress",
                        "Replacement LED fixtures scheduled for installation this week.",
                        "Field Crew #4",
                    ),
                ],
            },
            {
                "tracking_code": "LS-2026-1002",
                "user_id": demo_user.id if demo_user else None,
                "reporter_name": "Priya Nair",
                "title": "Overflowing recycling bins at Central Park entrance",
                "description": (
                    "Public recycling and waste bins by the east park gate have not been cleared "
                    "since Tuesday morning."
                ),
                "category": "Sanitation",
                "location": "Central Park East Gate",
                "priority": "medium",
                "status": "in_review",
                "upvotes": 9,
                "updates": [
                    ("open", "Report logged with photo location reference.", "Priya Nair"),
                    ("in_review", "Routed to Sanitation Zone B supervisor.", "Civic Support"),
                ],
            },
            {
                "tracking_code": "LS-2026-1003",
                "user_id": None,
                "reporter_name": "Marcus Chen",
                "title": "Standing water blocking bicycle lane after rain",
                "description": (
                    "Clogged storm drain near Pine St causes ankle-deep pooling whenever it rains."
                ),
                "category": "Water & Drainage",
                "location": "Pine St Bikeway, Block 200",
                "priority": "medium",
                "status": "resolved",
                "upvotes": 21,
                "updates": [
                    ("open", "Drainage blockage reported.", "Marcus Chen"),
                    ("in_progress", "Drain vacuum crew dispatched.", "Stormwater Dept"),
                    ("resolved", "Debris cleared and drain flow restored.", "Stormwater Dept"),
                ],
            },
        ]

        for item in sample_complaints:
            updates_data = item.pop("updates")
            complaint = Complaint(**item)
            db.add(complaint)
            db.flush()
            for status, note, updated_by in updates_data:
                db.add(
                    ComplaintUpdate(
                        complaint_id=complaint.id,
                        status=status,
                        note=note,
                        updated_by=updated_by,
                    )
                )

    db.commit()
