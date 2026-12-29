import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Project(Base):
    __tablename__ = "projects"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    college_id = Column(CHAR(36), ForeignKey("colleges.id"), nullable=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    owner_id = Column(CHAR(36), ForeignKey("users.id"), nullable=False)
    status = Column(String, default="open")  # open, in_progress, completed, closed
    max_team_size = Column(Integer, default=5)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    owner = relationship("User", foreign_keys=[owner_id])
    skills = relationship("ProjectSkill", back_populates="project", cascade="all, delete-orphan")
    team_members = relationship("TeamMember", back_populates="project", cascade="all, delete-orphan")
    tasks = relationship("ProjectTask", back_populates="project", cascade="all, delete-orphan")
    milestones = relationship("ProjectMilestone", back_populates="project", cascade="all, delete-orphan")


class ProjectSkill(Base):
    __tablename__ = "project_skills"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(CHAR(36), ForeignKey("projects.id"), nullable=False)
    skill_id = Column(CHAR(36), ForeignKey("skills.id"), nullable=False)

    project = relationship("Project", back_populates="skills")
    skill = relationship("Skill")


class TeamMember(Base):
    __tablename__ = "team_members"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(CHAR(36), ForeignKey("projects.id"), nullable=False)
    user_id = Column(CHAR(36), ForeignKey("users.id"), nullable=False)
    role = Column(String, default="member")  # owner, member
    status = Column(String, default="pending")  # pending, accepted, rejected
    joined_at = Column(DateTime, default=utcnow)

    project = relationship("Project", back_populates="team_members")
    user = relationship("User")


class ProjectTask(Base):
    __tablename__ = "project_tasks"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(CHAR(36), ForeignKey("projects.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    assigned_to = Column(CHAR(36), ForeignKey("users.id"), nullable=True)
    status = Column(String, default="todo")  # todo, in_progress, done
    due_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utcnow)

    project = relationship("Project", back_populates="tasks")
    assignee = relationship("User")


class ProjectMilestone(Base):
    __tablename__ = "project_milestones"

    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(CHAR(36), ForeignKey("projects.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    due_date = Column(DateTime, nullable=True)
    is_completed = Column(Boolean, default=False)

    project = relationship("Project", back_populates="milestones")
