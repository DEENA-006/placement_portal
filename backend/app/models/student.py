import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(CHAR(36), ForeignKey("users.id"), unique=True, nullable=False)
    register_number = Column(String, nullable=True)
    department_id = Column(CHAR(36), ForeignKey("departments.id"), nullable=True)
    graduation_year = Column(Integer, nullable=True)
    bio = Column(Text, nullable=True)
    phone = Column(String, nullable=True)
    linkedin_url = Column(String, nullable=True)
    github_url = Column(String, nullable=True)
    portfolio_url = Column(String, nullable=True)
    public_profile_enabled = Column(Boolean, default=True)
    career_goal = Column(String, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="student_profile")
    department = relationship("Department")
    skills = relationship("StudentSkill", back_populates="student")
    applications = relationship("Application", back_populates="student")
    bookmarks = relationship("Bookmark", back_populates="student")
    certificates = relationship("Certificate", back_populates="student")
    achievements = relationship("Achievement", back_populates="student")
