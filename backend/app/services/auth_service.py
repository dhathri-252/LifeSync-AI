import uuid
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password, verify_password
from app.models.notification import Notification
from app.models.profile import UserProfile
from app.models.user import User


def register_user(db: Session, full_name: str, email: str, password: str) -> tuple[User, str]:
    """Create a registered user account with default profile and welcome notification."""
    if len(password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must not exceed 72 UTF-8 bytes.",
        )
    normalized_email = email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        email=normalized_email,
        full_name=full_name.strip(),
        hashed_password=hash_password(password),
        is_active=True,
        is_guest=False,
        role="member",
    )
    db.add(user)
    db.flush()

    db.add(UserProfile(user_id=user.id))
    db.add(
        Notification(
            user_id=user.id,
            title="Account Created",
            message="Welcome to LifeSync AI! Explore Health, Education, Community, Safety, and AI tools.",
            category="system",
            is_read=False,
        )
    )
    db.commit()
    db.refresh(user)

    token = create_access_token(
        subject=str(user.id),
        extra_claims={"email": user.email, "is_guest": False},
    )
    return user, token


def authenticate_user(db: Session, email: str, password: str) -> tuple[User, str]:
    """Validate credentials and issue a JWT token."""
    normalized_email = email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or user.is_guest or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated.",
        )

    token = create_access_token(
        subject=str(user.id),
        extra_claims={"email": user.email, "is_guest": False},
    )
    return user, token


def create_guest_session(db: Session, display_name: str = "Guest Explorer") -> tuple[User, str]:
    """Create a temporary guest user record and issue a JWT token."""
    guest_suffix = uuid.uuid4().hex[:10]
    guest_email = f"guest_{guest_suffix}@guest.lifesync.local"
    user = User(
        email=guest_email,
        full_name=display_name.strip() or "Guest Explorer",
        hashed_password="",
        is_active=True,
        is_guest=True,
        role="guest",
    )
    db.add(user)
    db.flush()
    db.add(UserProfile(user_id=user.id, privacy_save_history=False))
    db.commit()
    db.refresh(user)

    token = create_access_token(
        subject=str(user.id),
        extra_claims={"email": user.email, "is_guest": True},
    )
    return user, token
