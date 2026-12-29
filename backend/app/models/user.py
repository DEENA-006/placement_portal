import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey, Boolean
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    college_id = Column(CHAR(36), ForeignKey("colleges.id"), nullable=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)  # student, faculty, admin
    full_name = Column(String, nullable=False)
    account_status = Column(String, default="active")
    avatar_url = Column(String, nullable=True)
    auth_provider = Column(String, default="local", nullable=True)
    google_id = Column(String, nullable=True, index=True)
    is_email_verified = Column(Boolean, default=False, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    college = relationship("College", back_populates="users")
    student_profile = relationship("StudentProfile", back_populates="user", uselist=False)
    faculty_profile = relationship("FacultyProfile", back_populates="user", uselist=False)
    notifications = relationship("Notification", back_populates="user")
