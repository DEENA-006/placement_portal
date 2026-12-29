import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Boolean, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    college_id = Column(CHAR(36), ForeignKey("colleges.id"), nullable=True)
    title = Column(String, nullable=False)
    organization = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, nullable=True)  # internship, hackathon, workshop, job, etc
    deadline = Column(DateTime, nullable=True)
    application_url = Column(String, nullable=True)
    location = Column(String, nullable=True)
    is_remote = Column(Boolean, default=False)
    eligibility = Column(Text, nullable=True)
    status = Column(String, default="pending")  # pending, approved, rejected
    created_by = Column(CHAR(36), ForeignKey("users.id"), nullable=False)
    approved_by = Column(CHAR(36), ForeignKey("users.id"), nullable=True)
    approved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    creator = relationship("User", foreign_keys=[created_by])
    approver = relationship("User", foreign_keys=[approved_by])
    skills = relationship("OpportunitySkill", back_populates="opportunity", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="opportunity")
    bookmarks = relationship("Bookmark", back_populates="opportunity")


class OpportunitySkill(Base):
    __tablename__ = "opportunity_skills"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    opportunity_id = Column(CHAR(36), ForeignKey("opportunities.id"), nullable=False)
    skill_id = Column(CHAR(36), ForeignKey("skills.id"), nullable=False)

    opportunity = relationship("Opportunity", back_populates="skills")
    skill = relationship("Skill")


class Application(Base):
    __tablename__ = "applications"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    opportunity_id = Column(CHAR(36), ForeignKey("opportunities.id"), nullable=False)
    student_id = Column(CHAR(36), ForeignKey("student_profiles.id"), nullable=False)
    status = Column(String, default="applied")  # applied, shortlisted, selected, rejected, completed
    notes = Column(Text, nullable=True)
    applied_at = Column(DateTime, default=utcnow)
    completion_date = Column(DateTime, nullable=True)
    completion_proof_url = Column(String, nullable=True)
    completion_notes = Column(Text, nullable=True)

    opportunity = relationship("Opportunity", back_populates="applications")
    student = relationship("StudentProfile", back_populates="applications")

    __table_args__ = (UniqueConstraint("opportunity_id", "student_id", name="uq_application"),)


class Bookmark(Base):
    __tablename__ = "bookmarks"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    opportunity_id = Column(CHAR(36), ForeignKey("opportunities.id"), nullable=False)
    student_id = Column(CHAR(36), ForeignKey("student_profiles.id"), nullable=False)
    created_at = Column(DateTime, default=utcnow)

    opportunity = relationship("Opportunity", back_populates="bookmarks")
    student = relationship("StudentProfile", back_populates="bookmarks")

    __table_args__ = (UniqueConstraint("opportunity_id", "student_id", name="uq_bookmark"),)
