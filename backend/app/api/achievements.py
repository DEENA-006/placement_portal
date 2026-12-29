from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select
from datetime import datetime, timezone
from app.database import get_db
from app.models.user import User
from app.models.student import StudentProfile
from app.models.achievement import Certificate, Achievement
from app.schemas.achievement import (
    CertificateCreate, CertificateOut,
    AchievementCreate, AchievementOut,
    BatchVerifyRequest,
)
from app.utils.dependencies import get_current_user, require_student, require_faculty

router = APIRouter(prefix="/api/achievements", tags=["achievements"])


@router.get("", response_model=list[AchievementOut])
@router.get("/", response_model=list[AchievementOut], include_in_schema=False)
async def get_my_achievements(
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    result = await db.execute(
        select(Achievement).where(Achievement.student_id == profile.id)
    )
    achievements = result.scalars().all()

    return [
        AchievementOut(
            id=a.id, student_id=a.student_id, title=a.title,
            description=a.description, category=a.category,
            achievement_date=a.achievement_date,
            verification_status=a.verification_status,
            evidence_url=a.evidence_url,
        ) for a in achievements
    ]


@router.post("", response_model=AchievementOut, status_code=201)
@router.post("/", response_model=AchievementOut, status_code=201, include_in_schema=False)
async def add_achievement(
    data: AchievementCreate,
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    achievement = Achievement(
        student_id=profile.id,
        title=data.title,
        description=data.description,
        category=data.category,
        achievement_date=data.achievement_date,
        evidence_url=data.evidence_url,
    )
    db.add(achievement)
    await db.flush()

    return AchievementOut(
        id=achievement.id, student_id=achievement.student_id,
        title=achievement.title, description=achievement.description,
        category=achievement.category, achievement_date=achievement.achievement_date,
        verification_status=achievement.verification_status,
        evidence_url=achievement.evidence_url,
    )


@router.post("/certificates", response_model=CertificateOut, status_code=201)
async def upload_certificate(
    data: CertificateCreate,
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    cert = Certificate(
        student_id=profile.id,
        title=data.title,
        issuer=data.issuer,
        issue_date=data.issue_date,
        certificate_url=data.certificate_url,
    )
    db.add(cert)
    await db.flush()

    return CertificateOut(
        id=cert.id, student_id=cert.student_id, title=cert.title,
        issuer=cert.issuer, issue_date=cert.issue_date,
        certificate_url=cert.certificate_url, file_path=cert.file_path,
        verification_status=cert.verification_status,
        verified_by=cert.verified_by, verified_at=cert.verified_at,
        rejection_reason=cert.rejection_reason,
        student_name=current_user.full_name,
        uploaded_at=cert.uploaded_at,
    )


@router.get("/certificates", response_model=list[CertificateOut])
async def get_my_certificates(
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    result = await db.execute(
        select(Certificate).where(Certificate.student_id == profile.id)
        .order_by(Certificate.uploaded_at.desc())
    )
    certs = result.scalars().all()

    return [
        CertificateOut(
            id=c.id, student_id=c.student_id, title=c.title,
            issuer=c.issuer, issue_date=c.issue_date,
            certificate_url=c.certificate_url, file_path=c.file_path,
            verification_status=c.verification_status,
            verified_by=c.verified_by, verified_at=c.verified_at,
            rejection_reason=c.rejection_reason,
            student_name=current_user.full_name,
            uploaded_at=c.uploaded_at,
        ) for c in certs
    ]


@router.get("/certificates/pending", response_model=list[CertificateOut])
async def get_pending_certificates(
    current_user: User = Depends(require_faculty),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Certificate)
        .options(selectinload(Certificate.student).selectinload(StudentProfile.user))
        .where(Certificate.verification_status == "self_reported")
        .order_by(Certificate.uploaded_at.desc())
    )
    certs = result.scalars().all()

    return [
        CertificateOut(
            id=c.id, student_id=c.student_id, title=c.title,
            issuer=c.issuer, issue_date=c.issue_date,
            certificate_url=c.certificate_url, file_path=c.file_path,
            verification_status=c.verification_status,
            verified_by=c.verified_by, verified_at=c.verified_at,
            rejection_reason=c.rejection_reason,
            student_name=c.student.user.full_name if c.student and c.student.user else None,
            uploaded_at=c.uploaded_at,
        ) for c in certs
    ]


@router.patch("/certificates/{cert_id}/verify", response_model=CertificateOut)
async def verify_certificate(
    cert_id: str,
    data: dict,
    current_user: User = Depends(require_faculty),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Certificate)
        .options(selectinload(Certificate.student).selectinload(StudentProfile.user))
        .where(Certificate.id == cert_id)
    )
    cert = result.scalar_one_or_none()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")

    new_status = data.get("status", "verified")
    cert.verification_status = new_status
    cert.verified_by = current_user.id
    cert.verified_at = datetime.now(timezone.utc)
    if new_status == "rejected":
        cert.rejection_reason = data.get("rejection_reason")

    await db.flush()

    return CertificateOut(
        id=cert.id, student_id=cert.student_id, title=cert.title,
        issuer=cert.issuer, issue_date=cert.issue_date,
        certificate_url=cert.certificate_url, file_path=cert.file_path,
        verification_status=cert.verification_status,
        verified_by=cert.verified_by, verified_at=cert.verified_at,
        rejection_reason=cert.rejection_reason,
        student_name=cert.student.user.full_name if cert.student and cert.student.user else None,
        uploaded_at=cert.uploaded_at,
    )


@router.post("/certificates/batch-verify")
async def batch_verify_certificates(
    data: BatchVerifyRequest,
    current_user: User = Depends(require_faculty),
    db: AsyncSession = Depends(get_db),
):
    updated = 0
    for cert_id in data.certificate_ids:
        result = await db.execute(select(Certificate).where(Certificate.id == cert_id))
        cert = result.scalar_one_or_none()
        if cert:
            cert.verification_status = data.status
            cert.verified_by = current_user.id
            cert.verified_at = datetime.now(timezone.utc)
            if data.status == "rejected":
                cert.rejection_reason = data.rejection_reason
            updated += 1

    return {"message": f"{updated} certificates updated"}
