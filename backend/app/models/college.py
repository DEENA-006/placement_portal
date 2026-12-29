import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class College(Base):
    __tablename__ = "colleges"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    code = Column(String, unique=True, nullable=False)
    domain = Column(String, nullable=True)
    status = Column(String, default="active")
    created_at = Column(DateTime, default=utcnow)

    users = relationship("User", back_populates="college")
    departments = relationship("Department", back_populates="college")


class Department(Base):
    __tablename__ = "departments"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    college_id = Column(CHAR(36), ForeignKey("colleges.id"), nullable=False)
    name = Column(String, nullable=False)
    code = Column(String, nullable=False)

    college = relationship("College", back_populates="departments")
