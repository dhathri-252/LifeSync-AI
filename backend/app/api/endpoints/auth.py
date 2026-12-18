from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.user import GuestLoginRequest, TokenResponse, UserLogin, UserOut, UserRegister
from app.services.auth_service import authenticate_user, create_guest_session, register_user

router = APIRouter()


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    """Register a new user account and return an access token."""
    user, token = register_user(db, payload.full_name, payload.email, payload.password)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    """Authenticate an existing registered user."""
    user, token = authenticate_user(db, payload.email, payload.password)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/guest", response_model=TokenResponse)
def guest_login(payload: GuestLoginRequest = GuestLoginRequest(), db: Session = Depends(get_db)):
    """Create a temporary guest session so visitors can use personalized features immediately."""
    user, token = create_guest_session(db, payload.display_name)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    """Return the currently authenticated user and profile."""
    return UserOut.model_validate(current_user)
