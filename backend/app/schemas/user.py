from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator("password")
    @classmethod
    def password_must_fit_bcrypt(cls, value: str) -> str:
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password must not exceed 72 UTF-8 bytes.")
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class GuestLoginRequest(BaseModel):
    display_name: str = Field(default="Guest Explorer", min_length=2, max_length=60)


class UserProfileSchema(BaseModel):
    phone: str = Field(default="", max_length=32)
    location: str = Field(default="", max_length=120)
    language: str = Field(default="en", max_length=16)
    emergency_contact_name: str = Field(default="", max_length=120)
    emergency_contact_phone: str = Field(default="", max_length=32)
    accessibility_high_contrast: bool = False
    accessibility_large_text: bool = False
    privacy_share_location: bool = False
    privacy_save_history: bool = True
    bio: str = Field(default="", max_length=1000)

    model_config = ConfigDict(from_attributes=True)


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    phone: Optional[str] = Field(default=None, max_length=32)
    location: Optional[str] = Field(default=None, max_length=120)
    language: Optional[str] = Field(default=None, max_length=16)
    emergency_contact_name: Optional[str] = Field(default=None, max_length=120)
    emergency_contact_phone: Optional[str] = Field(default=None, max_length=32)
    accessibility_high_contrast: Optional[bool] = None
    accessibility_large_text: Optional[bool] = None
    privacy_share_location: Optional[bool] = None
    privacy_save_history: Optional[bool] = None
    bio: Optional[str] = Field(default=None, max_length=1000)


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    is_active: bool
    is_guest: bool
    role: str
    created_at: datetime
    profile: Optional[UserProfileSchema] = None

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class SavedResourceCreate(BaseModel):
    module: str = Field(..., min_length=2, max_length=40)
    resource_id: str = Field(..., min_length=1, max_length=64)
    title: str = Field(..., min_length=2, max_length=180)
    summary: str = Field(default="", max_length=500)


class SavedResourceOut(BaseModel):
    id: int
    module: str
    resource_id: str
    title: str
    summary: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
