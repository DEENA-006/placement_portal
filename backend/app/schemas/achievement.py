from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime


class CertificateCreate(BaseModel):
    title: str
    issuer: Optional[str] = None
    issue_date: Optional[datetime] = None
    certificate_url: Optional[str] = None


class CertificateOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    student_id: str
    title: str
    issuer: Optional[str] = None
    issue_date: Optional[datetime] = None
    certificate_url: Optional[str] = None
    file_path: Optional[str] = None
    verification_status: str = "self_reported"
    verified_by: Optional[str] = None
    verified_at: Optional[datetime] = None
    rejection_reason: Optional[str] = None
    student_name: Optional[str] = None
    uploaded_at: Optional[datetime] = None


class AchievementCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: Optional[str] = None
    achievement_date: Optional[datetime] = None
    evidence_url: Optional[str] = None


class AchievementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    student_id: str
    title: str
    description: Optional[str] = None
    category: Optional[str] = None
    achievement_date: Optional[datetime] = None
    verification_status: str = "self_reported"
    evidence_url: Optional[str] = None


class BatchVerifyRequest(BaseModel):
    certificate_ids: List[str]
    status: str
    rejection_reason: Optional[str] = None
