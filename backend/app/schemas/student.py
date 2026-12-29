from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime


class SkillOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    category: str


class StudentSkillOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    skill: SkillOut
    proficiency_level: Optional[str] = None


class SkillAdd(BaseModel):
    skill_id: str
    proficiency_level: Optional[str] = "intermediate"


class StudentProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    register_number: Optional[str] = None
    department_id: Optional[str] = None
    graduation_year: Optional[int] = None
    bio: Optional[str] = None
    phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    public_profile_enabled: Optional[bool] = None
    career_goal: Optional[str] = None


class StudentProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    register_number: Optional[str] = None
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    department_code: Optional[str] = None
    graduation_year: Optional[int] = None
    bio: Optional[str] = None
    phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    public_profile_enabled: bool = True
    career_goal: Optional[str] = None
    full_name: Optional[str] = None
    email: Optional[str] = None
    avatar_url: Optional[str] = None
    skills: List[StudentSkillOut] = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class StudentSearchResult(BaseModel):
    user_id: str
    full_name: str
    skills: List[str] = []
    match_score: float = 0.0


class PublicPortfolio(BaseModel):
    full_name: str
    bio: Optional[str] = None
    skills: List[SkillOut] = []
    projects: List[dict] = []
    achievements: List[dict] = []
    certificates: List[dict] = []
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    career_goal: Optional[str] = None
