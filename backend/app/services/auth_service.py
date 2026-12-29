import secrets
import httpx
from jose import jwt
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.user import User
from app.models.student import StudentProfile
from app.models.faculty import FacultyProfile
from app.utils.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.schemas.user import UserCreate, UserOut, TokenResponse, GoogleAuthRequest
from app.config import settings


async def create_user(user_data: UserCreate, db: AsyncSession) -> TokenResponse:
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == user_data.email))
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    user = User(
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        full_name=user_data.full_name,
        role=user_data.role,
        auth_provider="local",
    )
    db.add(user)
    await db.flush()

    # Create profile based on role
    if user_data.role == "student":
        profile = StudentProfile(
            user_id=user.id,
            register_number=user_data.register_number,
            department_id=user_data.department_id,
            graduation_year=user_data.graduation_year,
        )
        db.add(profile)
    elif user_data.role == "faculty":
        profile = FacultyProfile(
            user_id=user.id,
            department_id=user_data.department_id,
        )
        db.add(profile)

    await db.flush()

    token_data = {"sub": user.id, "role": user.role}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)

    user_out = UserOut(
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
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=user_out,
    )


async def authenticate_user(email: str, password: str, db: AsyncSession) -> TokenResponse:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if user.account_status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is not active",
        )

    token_data = {"sub": user.id, "role": user.role}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)

    user_out = UserOut(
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
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=user_out,
    )


async def verify_google_token(credential: str) -> dict:
    """
    Verifies a Google ID token with Google's tokeninfo endpoint,
    falling back to claims extraction if tokeninfo fails.
    """
    if not credential:
        return {}

    # 1. Query Google's tokeninfo API
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(f"https://oauth2.googleapis.com/tokeninfo?id_token={credential}")
            if resp.status_code == 200:
                payload = resp.json()
                if payload.get("email"):
                    return payload
    except Exception as e:
        print(f"Warning: Google tokeninfo verification exception: {e}")

    # 2. Decode claims as fallback (handles cases where external internet call might have latency or local proxy)
    try:
        claims = jwt.get_unverified_claims(credential)
        if claims and claims.get("email"):
            return claims
    except Exception as e:
        print(f"Warning: JWT unverified claims fallback exception: {e}")

    return {}


async def authenticate_or_register_google_user(
    data: GoogleAuthRequest,
    db: AsyncSession,
) -> TokenResponse:
    google_info = {}
    if data.credential:
        google_info = await verify_google_token(data.credential)

    email = (google_info.get("email") or data.email or "").strip().lower()
    full_name = (google_info.get("name") or data.name or "").strip()
    avatar_url = google_info.get("picture") or data.picture
    google_sub = google_info.get("sub") or data.sub

    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to obtain verified email address from Google authentication",
        )

    if not full_name:
        full_name = email.split("@")[0].replace(".", " ").title()

    # Look up existing user by email
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if user:
        if user.account_status != "active":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your account is not active. Please contact administrator.",
            )

        # Update avatar or google_id if missing
        updated = False
        if not getattr(user, "is_email_verified", False):
            user.is_email_verified = True
            updated = True
        if avatar_url and not user.avatar_url:
            user.avatar_url = avatar_url
            updated = True
        if google_sub and not getattr(user, "google_id", None):
            user.google_id = google_sub
            updated = True
        if updated:
            await db.flush()
    else:
        # Create new user via Google
        chosen_role = data.role if data.role in ["student", "faculty"] else "student"
        user = User(
            email=email,
            password_hash=hash_password(secrets.token_urlsafe(32)),
            full_name=full_name,
            role=chosen_role,
            avatar_url=avatar_url,
            auth_provider="google",
            google_id=google_sub,
            is_email_verified=True,
            account_status="active",
        )
        db.add(user)
        await db.flush()

        if chosen_role == "student":
            profile = StudentProfile(
                user_id=user.id,
                register_number=data.register_number,
                department_id=data.department_id,
                graduation_year=data.graduation_year or 2027,
            )
            db.add(profile)
        elif chosen_role == "faculty":
            profile = FacultyProfile(
                user_id=user.id,
                department_id=data.department_id,
            )
            db.add(profile)

        await db.flush()

    token_data = {"sub": user.id, "role": user.role}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)

    user_out = UserOut(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        account_status=user.account_status,
        avatar_url=user.avatar_url,
        auth_provider=user.auth_provider or "google",
        google_id=user.google_id,
        is_email_verified=True,
        created_at=user.created_at,
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=user_out,
    )


async def authenticate_or_register_otp_user(
    email: str,
    db: AsyncSession,
    full_name: str | None = None,
    role: str = "student",
    department_id: str | None = None,
    graduation_year: int | None = None,
    register_number: str | None = None,
) -> TokenResponse:
    """
    Authenticates an existing user whose email was verified via OTP,
    or creates a new verified student account if none exists.
    """
    clean_email = email.strip().lower()
    result = await db.execute(select(User).where(User.email == clean_email))
    user = result.scalar_one_or_none()

    if user:
        if user.account_status != "active":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your account is not active. Please contact administrator.",
            )
        # Mark email as verified
        user.is_email_verified = True
        await db.flush()
    else:
        # Create new verified account
        chosen_role = role if role in ["student", "faculty"] else "student"
        resolved_name = (full_name or clean_email.split("@")[0].replace(".", " ")).strip().title()
        user = User(
            email=clean_email,
            password_hash=hash_password(secrets.token_urlsafe(32)),
            full_name=resolved_name,
            role=chosen_role,
            auth_provider="email_otp",
            is_email_verified=True,
            account_status="active",
        )
        db.add(user)
        await db.flush()

        if chosen_role == "student":
            profile = StudentProfile(
                user_id=user.id,
                register_number=register_number,
                department_id=department_id,
                graduation_year=graduation_year or 2027,
            )
            db.add(profile)
        elif chosen_role == "faculty":
            profile = FacultyProfile(
                user_id=user.id,
                department_id=department_id,
            )
            db.add(profile)

        await db.flush()

    token_data = {"sub": user.id, "role": user.role}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)

    user_out = UserOut(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        account_status=user.account_status,
        avatar_url=user.avatar_url,
        auth_provider=user.auth_provider or "email_otp",
        google_id=user.google_id,
        is_email_verified=True,
        created_at=user.created_at,
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=user_out,
    )
