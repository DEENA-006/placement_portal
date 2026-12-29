import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Certificate(Base):
    __tablename__ = "certificates"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(CHAR(36), ForeignKey("student_profiles.id"), nullable=False)
    title = Column(String, nullable=False)
    issuer = Column(String, nullable=True)
    issue_date = Column(DateTime, nullable=True)
    certificate_url = Column(String, nullable=True)
    file_path = Column(String, nullable=True)
    verification_status = Column(String, default="self_reported")  # self_reported, verified, rejected
    verified_by = Column(CHAR(36), ForeignKey("users.id"), nullable=True)
    verified_at = Column(DateTime, nullable=True)
    rejection_reason = Column(String, nullable=True)
    uploaded_at = Column(DateTime, default=utcnow)

    student = relationship("StudentProfile", back_populates="certificates")
    verifier = relationship("User", foreign_keys=[verified_by])


class Achievement(Base):
    __tablename__ = "achievements"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(CHAR(36), ForeignKey("student_profiles.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, nullable=True)
    achievement_date = Column(DateTime, nullable=True)
    verification_status = Column(String, default="self_reported")
    evidence_url = Column(String, nullable=True)

    student = relationship("StudentProfile", back_populates="achievements")
