from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models.user import User
from app.models.opportunity import Opportunity, Application
from app.models.project import Project
from app.models.achievement import Certificate
from app.models.skill import StudentSkill, Skill
from app.schemas.analytics import DashboardStats
from app.utils.dependencies import require_admin

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    # Total students
    result = await db.execute(
        select(func.count()).select_from(User).where(User.role == "student")
    )
    total_students = result.scalar()

    # Active students
    result = await db.execute(
        select(func.count()).select_from(User).where(
            User.role == "student", User.account_status == "active"
        )
    )
    active_students = result.scalar()

    # Total faculty
    result = await db.execute(
        select(func.count()).select_from(User).where(User.role == "faculty")
    )
    total_faculty = result.scalar()

    # Total opportunities
    result = await db.execute(select(func.count()).select_from(Opportunity))
    total_opportunities = result.scalar()

    # Opportunities by category
    result = await db.execute(
        select(Opportunity.category, func.count()).group_by(Opportunity.category)
    )
    opportunities_by_category = {row[0] or "uncategorized": row[1] for row in result.all()}

    # Total applications
    result = await db.execute(select(func.count()).select_from(Application))
    total_applications = result.scalar()

    # Applications by status
    result = await db.execute(
        select(Application.status, func.count()).group_by(Application.status)
    )
    applications_by_status = {row[0]: row[1] for row in result.all()}

    # Top skills
    result = await db.execute(
        select(Skill.name, func.count(StudentSkill.id))
        .join(StudentSkill, StudentSkill.skill_id == Skill.id)
        .group_by(Skill.name)
        .order_by(func.count(StudentSkill.id).desc())
        .limit(10)
    )
    top_skills = [{"name": row[0], "count": row[1]} for row in result.all()]

    # Verification stats
    result = await db.execute(
        select(Certificate.verification_status, func.count())
        .group_by(Certificate.verification_status)
    )
    verification_stats = {row[0]: row[1] for row in result.all()}

    # Total projects
    result = await db.execute(select(func.count()).select_from(Project))
    total_projects = result.scalar()

    # Projects by status
    result = await db.execute(
        select(Project.status, func.count()).group_by(Project.status)
    )
    projects_by_status = {row[0]: row[1] for row in result.all()}

    # Total certificates
    result = await db.execute(select(func.count()).select_from(Certificate))
    total_certificates = result.scalar()

    return DashboardStats(
        total_students=total_students,
        active_students=active_students,
        total_faculty=total_faculty,
        total_opportunities=total_opportunities,
        opportunities_by_category=opportunities_by_category,
        total_applications=total_applications,
        applications_by_status=applications_by_status,
        top_skills=top_skills,
        verification_stats=verification_stats,
        total_projects=total_projects,
        projects_by_status=projects_by_status,
        total_certificates=total_certificates,
    )
