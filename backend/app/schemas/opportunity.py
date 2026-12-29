from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

from app.schemas.student import SkillOut


class OpportunityCreate(BaseModel):
    title: str
    organization: str
    description: Optional[str] = None
    category: Optional[str] = None
    deadline: Optional[datetime] = None
    application_url: Optional[str] = None
    location: Optional[str] = None
    is_remote: bool = False
    eligibility: Optional[str] = None
    skill_ids: List[str] = []


class OpportunityUpdate(BaseModel):
    title: Optional[str] = None
    organization: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    deadline: Optional[datetime] = None
    application_url: Optional[str] = None
    location: Optional[str] = None
    is_remote: Optional[bool] = None
    eligibility: Optional[str] = None
    skill_ids: Optional[List[str]] = None


class OpportunityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    college_id: Optional[str] = None
    title: str
    organization: str
    description: Optional[str] = None
    category: Optional[str] = None
    deadline: Optional[datetime] = None
    days_left: Optional[int] = None
    is_expired: bool = False
    application_url: Optional[str] = None
    location: Optional[str] = None
    is_remote: bool = False
    eligibility: Optional[str] = None
    status: str = "pending"
    created_by: Optional[str] = None
    creator_name: Optional[str] = None
    approved_by: Optional[str] = None
    approved_at: Optional[datetime] = None
    skills: List[SkillOut] = []
    is_bookmarked: bool = False
    has_applied: bool = False
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class ApplicationCreate(BaseModel):
    notes: Optional[str] = None


class ApplicationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    opportunity: Optional[OpportunityOut] = None
    status: str = "applied"
    notes: Optional[str] = None
    applied_at: Optional[datetime] = None
    completion_date: Optional[datetime] = None
    completion_proof_url: Optional[str] = None
    completion_notes: Optional[str] = None


class CompleteApplicationRequest(BaseModel):
    completion_proof_url: Optional[str] = None
    completion_notes: Optional[str] = None


class OpportunityListResponse(BaseModel):
    items: List[OpportunityOut]
    total: int
    page: int
    limit: int
