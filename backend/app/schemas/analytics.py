from pydantic import BaseModel
from typing import List, Dict, Optional


class DashboardStats(BaseModel):
    total_students: int = 0
    active_students: int = 0
    total_faculty: int = 0
    total_opportunities: int = 0
    opportunities_by_category: Dict[str, int] = {}
    total_applications: int = 0
    applications_by_status: Dict[str, int] = {}
    top_skills: List[dict] = []
    verification_stats: Dict[str, int] = {}
    total_projects: int = 0
    projects_by_status: Dict[str, int] = {}
    total_certificates: int = 0
