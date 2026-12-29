from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.schemas.user import (
    UserCreate, UserLogin, TokenResponse, RefreshRequest, UserWithProfile, UserOut,
    StudentProfileBrief, FacultyProfileBrief, GoogleAuthRequest,
    SendOtpRequest, VerifyOtpRequest, OtpResponse,
)
from app.services.auth_service import (
    create_user, authenticate_user, authenticate_or_register_google_user,
    authenticate_or_register_otp_user,
)
from app.services.email_service import generate_and_send_otp, verify_otp, invalidate_otp
from app.utils.security import decode_token, create_access_token
from app.utils.dependencies import get_current_user
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/google/config")
async def get_google_config():
    """Returns Google client configuration for frontend initialization."""
    return {
        "client_id": settings.GOOGLE_CLIENT_ID or "",
        "enabled": bool(settings.GOOGLE_CLIENT_ID),
    }


@router.post("/google", response_model=TokenResponse)
async def google_auth(
    data: GoogleAuthRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Authenticate or register a student / faculty member seamlessly via Google.
    Supports Google Identity Services (GIS) ID Token credentials.
    """
    return await authenticate_or_register_google_user(data, db)


@router.post("/send-otp")
async def send_otp(data: SendOtpRequest):
    """
    Sends a real 6-digit verification code to the user's email address.
    """
    email = data.email.strip().lower()
    if not email or "@" not in email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Valid email address is required.",
        )
    otp, delivered, msg = await generate_and_send_otp(email, purpose=data.purpose or "Email Verification")
    return {
        "success": True,
        "email": email,
        "email_delivered": delivered,
        "message": f"Verification code sent to {email}. Please check your inbox (and spam folder)." if delivered else msg,
        "dev_otp": None if delivered else otp,
    }


@router.post("/verify-otp", response_model=OtpResponse)
async def verify_email_otp(
    data: VerifyOtpRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Verifies the 6-digit OTP code. If auto_login is True, returns an authenticated session.
    """
    email = data.email.strip().lower()
    if not email or not data.otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and verification code are required.",
        )

    is_valid, message = verify_otp(email, data.otp)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=message,
        )

    token_response = None
    if data.auto_login:
        token_response = await authenticate_or_register_otp_user(
            email=email,
            db=db,
            full_name=data.full_name,
            role=data.role or "student",
            department_id=data.department_id,
            graduation_year=data.graduation_year,
            register_number=data.register_number,
        )
    else:
        # Update user in DB if exists
        result = await db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()
        if user:
            user.is_email_verified = True
            await db.flush()

    return OtpResponse(
        success=True,
        message=message,
        email=email,
        is_email_verified=True,
        token_response=token_response,
    )


@router.post("/register", response_model=TokenResponse)
async def register(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    return await create_user(user_data, db)


@router.post("/login", response_model=TokenResponse)
async def login(
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    email = None
    password = None
    content_type = request.headers.get("content-type", "")
    if "application/json" in content_type:
        try:
            body = await request.json()
            email = body.get("email") or body.get("username")
            password = body.get("password")
        except Exception:
            pass
    else:
        try:
            form = await request.form()
            email = form.get("email") or form.get("username")
            password = form.get("password")
        except Exception:
            pass

    if not email or not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required",
        )

    return await authenticate_user(str(email), str(password), db)



@router.post("/refresh", response_model=dict)
async def refresh_token(data: RefreshRequest, db: AsyncSession = Depends(get_db)):
    payload = decode_token(data.refresh_token)
    if payload is None or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )
    user_id = payload.get("sub")
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    new_access = create_access_token({"sub": user.id, "role": user.role})
    return {"access_token": new_access, "token_type": "bearer"}


@router.get("/me", response_model=UserWithProfile)
async def get_me(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Reload with relationships
    result = await db.execute(
        select(User)
        .options(selectinload(User.student_profile))
        .options(selectinload(User.faculty_profile))
        .where(User.id == current_user.id)
    )
    user = result.scalar_one()

    student_profile = None
    faculty_profile = None
    if user.student_profile:
        student_profile = StudentProfileBrief.model_validate(user.student_profile)
    if user.faculty_profile:
        faculty_profile = FacultyProfileBrief.model_validate(user.faculty_profile)

    return UserWithProfile(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        account_status=user.account_status,
        avatar_url=user.avatar_url,
        auth_provider=user.auth_provider or "local",
        google_id=user.google_id,
        is_email_verified=bool(getattr(user, "is_email_verified", False)),
        created_at=user.created_at,
        student_profile=student_profile,
        faculty_profile=faculty_profile,
    )
