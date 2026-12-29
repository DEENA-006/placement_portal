from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

from app.schemas.student import SkillOut


class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    assigned_to: Optional[str] = None
    due_date: Optional[datetime] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    assigned_to: Optional[str] = None
    status: Optional[str] = None
    due_date: Optional[datetime] = None


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    project_id: str
    title: str
    description: Optional[str] = None
    assigned_to: Optional[str] = None
    status: str = "todo"
    due_date: Optional[datetime] = None
    created_at: Optional[datetime] = None


class MilestoneCreate(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None


class MilestoneUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    is_completed: Optional[bool] = None


class MilestoneOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    project_id: str
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    is_completed: bool = False


class TeamMemberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    full_name: Optional[str] = None
    role: str = "member"
    status: str = "pending"
    joined_at: Optional[datetime] = None


class ProjectCreate(BaseModel):
    title: str
    description: Optional[str] = None
    max_team_size: int = 5
    skill_ids: List[str] = []


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    max_team_size: Optional[int] = None
    status: Optional[str] = None
    skill_ids: Optional[List[str]] = None


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    college_id: Optional[str] = None
    title: str
    description: Optional[str] = None
    owner_id: Optional[str] = None
    owner_name: Optional[str] = None
    status: str = "open"
    max_team_size: int = 5
    skills: List[SkillOut] = []
    team_members: List[TeamMemberOut] = []
    tasks: List[TaskOut] = []
    milestones: List[MilestoneOut] = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class MatchingProject(BaseModel):
    project: ProjectOut
    match_score: float = 0.0
    matching_skills: List[str] = []
