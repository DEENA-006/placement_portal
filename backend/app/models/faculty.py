import uuid
from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.orm import relationship
from app.database import Base


class FacultyProfile(Base):
    __tablename__ = "faculty_profiles"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(CHAR(36), ForeignKey("users.id"), unique=True, nullable=False)
    department_id = Column(CHAR(36), ForeignKey("departments.id"), nullable=True)
    designation = Column(String, nullable=True)
    specialization = Column(String, nullable=True)

    user = relationship("User", back_populates="faculty_profile")
    department = relationship("Department")
