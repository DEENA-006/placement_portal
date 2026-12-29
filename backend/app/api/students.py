from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select, func
from app.database import get_db
from app.models.user import User
from app.models.student import StudentProfile
from app.models.college import Department
from app.models.skill import Skill, StudentSkill
from app.models.project import Project, TeamMember
from app.models.achievement import Certificate, Achievement
from app.schemas.student import (
    StudentProfileUpdate, StudentProfileOut, SkillAdd,
    StudentSkillOut, SkillOut, StudentSearchResult, PublicPortfolio,
)
from app.utils.dependencies import get_current_user, require_student, require_faculty_or_admin
from app.models.opportunity import Application

router = APIRouter(prefix="/api/students", tags=["students"])


@router.get("/dashboard")
async def get_student_dashboard(
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile)
        .options(selectinload(StudentProfile.skills))
        .where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Student profile not found")

    total_skills = len(profile.skills)

    app_res = await db.execute(
        select(func.count()).select_from(Application).where(Application.student_id == profile.id)
    )
    total_applications = app_res.scalar() or 0

    completed_res = await db.execute(
        select(func.count()).select_from(Application).where(
            Application.student_id == profile.id,
            Application.status == "completed",
        )
    )
    completed_opportunities = completed_res.scalar() or 0

    cert_res = await db.execute(
        select(func.count()).select_from(Certificate).where(
            Certificate.student_id == profile.id, Certificate.verification_status == "verified"
        )
    )
    verified_certificates = cert_res.scalar() or 0

    proj_res = await db.execute(
        select(func.count()).select_from(TeamMember).where(
            TeamMember.user_id == current_user.id, TeamMember.status == "accepted"
        )
    )
    active_projects = proj_res.scalar() or 0

    return {
        "total_skills": total_skills,
        "total_applications": total_applications,
        "completed_opportunities": completed_opportunities,
        "verified_certificates": verified_certificates,
        "active_projects": active_projects,
    }



@router.get("/departments")
async def list_departments_for_students(
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Department).order_by(Department.name))
    departments = result.scalars().all()
    return [{"id": d.id, "name": d.name, "code": d.code} for d in departments]


@router.get("/profile", response_model=StudentProfileOut)
async def get_my_profile(
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile)
        .options(selectinload(StudentProfile.skills).selectinload(StudentSkill.skill))
        .options(selectinload(StudentProfile.department))
        .options(selectinload(StudentProfile.user))
        .where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Student profile not found")

    skills_out = []
    for ss in profile.skills:
        skills_out.append(StudentSkillOut(
            id=ss.id,
            skill=SkillOut(id=ss.skill.id, name=ss.skill.name, category=ss.skill.category),
            proficiency_level=ss.proficiency_level,
        ))

    return StudentProfileOut(
        id=profile.id,
        user_id=profile.user_id,
        register_number=profile.register_number,
        department_id=profile.department_id,
        department_name=profile.department.name if profile.department else None,
        department_code=profile.department.code if profile.department else None,
        graduation_year=profile.graduation_year,
        bio=profile.bio,
        phone=profile.phone,
        linkedin_url=profile.linkedin_url,
        github_url=profile.github_url,
        portfolio_url=profile.portfolio_url,
        public_profile_enabled=profile.public_profile_enabled,
        career_goal=profile.career_goal,
        full_name=profile.user.full_name if profile.user else None,
        email=profile.user.email if profile.user else None,
        avatar_url=profile.user.avatar_url if profile.user else None,
        skills=skills_out,
        created_at=profile.created_at,
        updated_at=profile.updated_at,
    )


@router.get("/profile/{user_id}", response_model=StudentProfileOut)
async def get_student_profile_by_user_id(
    user_id: str,
    current_user: User = Depends(require_faculty_or_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile)
        .options(selectinload(StudentProfile.skills).selectinload(StudentSkill.skill))
        .options(selectinload(StudentProfile.department))
        .options(selectinload(StudentProfile.user))
        .where(StudentProfile.user_id == user_id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Student profile not found")

    skills_out = []
    for ss in profile.skills:
        skills_out.append(StudentSkillOut(
            id=ss.id,
            skill=SkillOut(id=ss.skill.id, name=ss.skill.name, category=ss.skill.category),
            proficiency_level=ss.proficiency_level,
        ))

    return StudentProfileOut(
        id=profile.id,
        user_id=profile.user_id,
        register_number=profile.register_number,
        department_id=profile.department_id,
        department_name=profile.department.name if profile.department else None,
        department_code=profile.department.code if profile.department else None,
        graduation_year=profile.graduation_year,
        bio=profile.bio,
        phone=profile.phone,
        linkedin_url=profile.linkedin_url,
        github_url=profile.github_url,
        portfolio_url=profile.portfolio_url,
        public_profile_enabled=profile.public_profile_enabled,
        career_goal=profile.career_goal,
        full_name=profile.user.full_name if profile.user else None,
        email=profile.user.email if profile.user else None,
        avatar_url=profile.user.avatar_url if profile.user else None,
        skills=skills_out,
        created_at=profile.created_at,
        updated_at=profile.updated_at,
    )


@router.put("/profile", response_model=StudentProfileOut)
async def update_profile(
    data: StudentProfileUpdate,
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Student profile not found")

    update_data = data.model_dump(exclude_unset=True)
    if "full_name" in update_data:
        fn = update_data.pop("full_name")
        if fn and fn.strip():
            current_user.full_name = fn.strip()
    for key, value in update_data.items():
        setattr(profile, key, value)

    await db.flush()

    # Re-fetch with relationships
    return await get_my_profile(current_user, db)


@router.get("/skills", response_model=list[StudentSkillOut])
async def get_my_skills(
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    result = await db.execute(
        select(StudentSkill)
        .options(selectinload(StudentSkill.skill))
        .where(StudentSkill.student_id == profile.id)
    )
    student_skills = result.scalars().all()

    return [
        StudentSkillOut(
            id=ss.id,
            skill=SkillOut(id=ss.skill.id, name=ss.skill.name, category=ss.skill.category),
            proficiency_level=ss.proficiency_level,
        )
        for ss in student_skills
    ]


@router.post("/skills", response_model=StudentSkillOut)
async def add_skill(
    data: SkillAdd,
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    # Check skill exists
    result = await db.execute(select(Skill).where(Skill.id == data.skill_id))
    skill = result.scalar_one_or_none()
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")

    # Check if already added
    result = await db.execute(
        select(StudentSkill).where(
            StudentSkill.student_id == profile.id,
            StudentSkill.skill_id == data.skill_id,
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Skill already added")

    ss = StudentSkill(
        student_id=profile.id,
        skill_id=data.skill_id,
        proficiency_level=data.proficiency_level,
    )
    db.add(ss)
    await db.flush()

    return StudentSkillOut(
        id=ss.id,
        skill=SkillOut(id=skill.id, name=skill.name, category=skill.category),
        proficiency_level=ss.proficiency_level,
    )


@router.delete("/skills/{skill_id}")
async def remove_skill(
    skill_id: str,
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    result = await db.execute(
        select(StudentSkill).where(
            StudentSkill.student_id == profile.id,
            StudentSkill.skill_id == skill_id,
        )
    )
    ss = result.scalar_one_or_none()
    if not ss:
        raise HTTPException(status_code=404, detail="Skill not found in profile")

    await db.delete(ss)
    return {"message": "Skill removed"}


@router.get("/search", response_model=list[StudentSearchResult])
async def search_students(
    skills: str = "",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not skills.strip():
        return []

    skill_names = [s.strip().lower() for s in skills.split(",") if s.strip()]
    if not skill_names:
        return []

    # Get matching skill IDs
    result = await db.execute(select(Skill))
    all_skills = result.scalars().all()
    target_skill_ids = set()
    for sk in all_skills:
        if sk.name.lower() in skill_names:
            target_skill_ids.add(sk.id)

    if not target_skill_ids:
        return []

    # Get students with their skills
    result = await db.execute(
        select(StudentProfile)
        .options(selectinload(StudentProfile.skills).selectinload(StudentSkill.skill))
        .options(selectinload(StudentProfile.user))
    )
    students = result.scalars().all()

    results = []
    for student in students:
        student_skill_ids = set(ss.skill_id for ss in student.skills)
        matched = student_skill_ids & target_skill_ids
        if matched:
            score = len(matched) / len(target_skill_ids) * 100
            skill_list = [ss.skill.name for ss in student.skills if ss.skill_id in matched]
            results.append(StudentSearchResult(
                user_id=student.user_id,
                full_name=student.user.full_name if student.user else "",
                skills=skill_list,
                match_score=round(score, 1),
            ))

    results.sort(key=lambda x: x.match_score, reverse=True)
    return results


@router.get("/portfolio/{user_id}", response_model=PublicPortfolio)
async def get_public_portfolio(
    user_id: str,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile)
        .options(selectinload(StudentProfile.skills).selectinload(StudentSkill.skill))
        .options(selectinload(StudentProfile.user))
        .options(selectinload(StudentProfile.achievements))
        .options(selectinload(StudentProfile.certificates))
        .where(StudentProfile.user_id == user_id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Student not found")

    if not profile.public_profile_enabled:
        raise HTTPException(status_code=403, detail="Profile is not public")

    # Get projects where user is a team member
    result = await db.execute(
        select(TeamMember)
        .options(selectinload(TeamMember.project))
        .where(TeamMember.user_id == user_id, TeamMember.status == "accepted")
    )
    team_memberships = result.scalars().all()

    projects_out = []
    for tm in team_memberships:
        p = tm.project
        projects_out.append({
            "id": p.id,
            "title": p.title,
            "description": p.description,
            "status": p.status,
            "role": tm.role,
        })

    achievements_out = [
        {"id": a.id, "title": a.title, "description": a.description, "category": a.category}
        for a in profile.achievements
    ]

    certificates_out = [
        {"id": c.id, "title": c.title, "issuer": c.issuer, "verification_status": c.verification_status}
        for c in profile.certificates
    ]

    skills_out = [
        SkillOut(id=ss.skill.id, name=ss.skill.name, category=ss.skill.category)
        for ss in profile.skills
    ]

    return PublicPortfolio(
        full_name=profile.user.full_name if profile.user else "",
        bio=profile.bio,
        skills=skills_out,
        projects=projects_out,
        achievements=achievements_out,
        certificates=certificates_out,
        linkedin_url=profile.linkedin_url,
        github_url=profile.github_url,
        portfolio_url=profile.portfolio_url,
        career_goal=profile.career_goal,
    )
