import uuid
from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.orm import relationship
from app.database import Base


class Skill(Base):
    __tablename__ = "skills"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, unique=True, nullable=False)
    category = Column(String, nullable=False)  # technical, non_technical


class StudentSkill(Base):
    __tablename__ = "student_skills"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(CHAR(36), ForeignKey("student_profiles.id"), nullable=False)
    skill_id = Column(CHAR(36), ForeignKey("skills.id"), nullable=False)
    proficiency_level = Column(String, nullable=True)  # beginner, intermediate, advanced

    student = relationship("StudentProfile", back_populates="skills")
    skill = relationship("Skill")
