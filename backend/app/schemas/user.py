from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime


class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    role: str = "student"
    register_number: Optional[str] = None
    department_id: Optional[str] = None
    graduation_year: Optional[int] = None


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    full_name: str
    role: str
    account_status: str
    avatar_url: Optional[str] = None
    auth_provider: Optional[str] = "local"
    google_id: Optional[str] = None
    is_email_verified: bool = False
    created_at: Optional[datetime] = None


class SendOtpRequest(BaseModel):
    email: str
    purpose: Optional[str] = "Email Verification"


class VerifyOtpRequest(BaseModel):
    email: str
    otp: str
    auto_login: Optional[bool] = True
    role: Optional[str] = "student"
    full_name: Optional[str] = None
    department_id: Optional[str] = None
    graduation_year: Optional[int] = None
    register_number: Optional[str] = None


class GoogleAuthRequest(BaseModel):
    credential: Optional[str] = None  # Google ID token (JWT from Google Identity Services)
    access_token: Optional[str] = None
    email: Optional[str] = None
    name: Optional[str] = None
    picture: Optional[str] = None
    sub: Optional[str] = None
    role: Optional[str] = "student"
    department_id: Optional[str] = None
    graduation_year: Optional[int] = None
    register_number: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


class OtpResponse(BaseModel):
    success: bool
    message: str
    email: str
    is_email_verified: bool = False
    token_response: Optional[TokenResponse] = None


class RefreshRequest(BaseModel):
    refresh_token: str


class StudentProfileBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    register_number: Optional[str] = None
    department_id: Optional[str] = None
    graduation_year: Optional[int] = None
    bio: Optional[str] = None


class FacultyProfileBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    department_id: Optional[str] = None
    designation: Optional[str] = None
    specialization: Optional[str] = None


class UserWithProfile(UserOut):
    student_profile: Optional[StudentProfileBrief] = None
    faculty_profile: Optional[FacultyProfileBrief] = None
