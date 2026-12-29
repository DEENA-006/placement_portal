from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.models.project import Project, ProjectSkill
from app.models.student import StudentProfile
from app.models.skill import StudentSkill, Skill


def match_score(student_skills: set, required_skills: set) -> float:
    if not required_skills:
        return 0.0
    intersection = student_skills & required_skills
    return len(intersection) / len(required_skills) * 100


async def find_matching_students(project_id: str, db: AsyncSession) -> list:
    # Get project required skill ids
    result = await db.execute(
        select(ProjectSkill.skill_id).where(ProjectSkill.project_id == project_id)
    )
    required_skill_ids = set(row[0] for row in result.all())

    if not required_skill_ids:
        return []

    # Get all students with their skills
    result = await db.execute(
        select(StudentProfile)
        .options(selectinload(StudentProfile.skills).selectinload(StudentSkill.skill))
        .options(selectinload(StudentProfile.user))
    )
    students = result.scalars().all()

    matches = []
    for student in students:
        student_skill_ids = set(ss.skill_id for ss in student.skills)
        score = match_score(student_skill_ids, required_skill_ids)
        if score > 0:
            matching_skill_names = []
            for ss in student.skills:
                if ss.skill_id in required_skill_ids:
                    matching_skill_names.append(ss.skill.name)
            matches.append({
                "user_id": student.user_id,
                "full_name": student.user.full_name if student.user else "",
                "skills": matching_skill_names,
                "match_score": round(score, 1),
            })

    matches.sort(key=lambda x: x["match_score"], reverse=True)
    return matches


async def find_matching_projects(student_id: str, db: AsyncSession) -> list:
    # Get student skill ids
    result = await db.execute(
        select(StudentSkill).where(StudentSkill.student_id == student_id)
        .options(selectinload(StudentSkill.skill))
    )
    student_skills_rows = result.scalars().all()
    student_skill_ids = set(ss.skill_id for ss in student_skills_rows)
    student_skill_names = {ss.skill_id: ss.skill.name for ss in student_skills_rows}

    if not student_skill_ids:
        return []

    # Get all projects with their required skills
    result = await db.execute(
        select(Project)
        .options(selectinload(Project.skills).selectinload(ProjectSkill.skill))
        .options(selectinload(Project.owner))
        .where(Project.status == "open")
    )
    projects = result.scalars().all()

    matches = []
    for project in projects:
        required_skill_ids = set(ps.skill_id for ps in project.skills)
        score = match_score(student_skill_ids, required_skill_ids)
        if score > 0:
            matching = [student_skill_names[sid] for sid in student_skill_ids & required_skill_ids]
            proj_out = {
                "id": project.id,
                "title": project.title,
                "description": project.description,
                "owner_id": project.owner_id,
                "owner_name": project.owner.full_name if project.owner else "",
                "status": project.status,
                "max_team_size": project.max_team_size,
                "skills": [{"id": ps.skill.id, "name": ps.skill.name, "category": ps.skill.category} for ps in project.skills],
                "team_members": [],
                "tasks": [],
                "milestones": [],
                "created_at": project.created_at,
                "updated_at": project.updated_at,
            }
            matches.append({
                "project": proj_out,
                "match_score": round(score, 1),
                "matching_skills": matching,
            })

    matches.sort(key=lambda x: x["match_score"], reverse=True)
    return matches
