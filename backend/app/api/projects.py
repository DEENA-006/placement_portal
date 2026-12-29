from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select, func, or_
from datetime import datetime, timezone
from app.database import get_db
from app.models.user import User
from app.models.student import StudentProfile
from app.models.project import Project, ProjectSkill, TeamMember, ProjectTask, ProjectMilestone
from app.models.skill import StudentSkill
from app.schemas.project import (
    ProjectCreate, ProjectUpdate, ProjectOut,
    TaskCreate, TaskUpdate, TaskOut,
    MilestoneCreate, MilestoneUpdate, MilestoneOut,
    TeamMemberOut, MatchingProject,
)
from app.schemas.student import SkillOut, StudentSearchResult
from app.services.team_matcher import find_matching_projects, find_matching_students
from app.utils.dependencies import get_current_user, require_student

router = APIRouter(prefix="/api/projects", tags=["projects"])


def build_project_out(project):
    skills_out = []
    for ps in (project.skills or []):
        if ps.skill:
            skills_out.append(SkillOut(id=ps.skill.id, name=ps.skill.name, category=ps.skill.category))

    team_out = []
    for tm in (project.team_members or []):
        team_out.append(TeamMemberOut(
            id=tm.id,
            user_id=tm.user_id,
            full_name=tm.user.full_name if tm.user else None,
            role=tm.role,
            status=tm.status,
            joined_at=tm.joined_at,
        ))

    tasks_out = [
        TaskOut(
            id=t.id, project_id=t.project_id, title=t.title,
            description=t.description, assigned_to=t.assigned_to,
            status=t.status, due_date=t.due_date, created_at=t.created_at,
        ) for t in (project.tasks or [])
    ]

    milestones_out = [
        MilestoneOut(
            id=m.id, project_id=m.project_id, title=m.title,
            description=m.description, due_date=m.due_date,
            is_completed=m.is_completed,
        ) for m in (project.milestones or [])
    ]

    return ProjectOut(
        id=project.id,
        college_id=project.college_id,
        title=project.title,
        description=project.description,
        owner_id=project.owner_id,
        owner_name=project.owner.full_name if project.owner else None,
        status=project.status,
        max_team_size=project.max_team_size,
        skills=skills_out,
        team_members=team_out,
        tasks=tasks_out,
        milestones=milestones_out,
        created_at=project.created_at,
        updated_at=project.updated_at,
    )


def _project_load_options():
    return [
        selectinload(Project.skills).selectinload(ProjectSkill.skill),
        selectinload(Project.team_members).selectinload(TeamMember.user),
        selectinload(Project.tasks),
        selectinload(Project.milestones),
        selectinload(Project.owner),
    ]


@router.get("/matching", response_model=list[MatchingProject])
@router.get("/recommended", response_model=list[MatchingProject])
async def get_matching_projects(
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    matches = await find_matching_projects(profile.id, db)
    return [MatchingProject(**m) for m in matches]


@router.get("/my")
async def get_my_projects(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Project)
        .options(*_project_load_options())
        .join(TeamMember, TeamMember.project_id == Project.id)
        .where(TeamMember.user_id == current_user.id)
        .order_by(Project.created_at.desc())
    )
    projects = result.scalars().all()
    return [build_project_out(p) for p in projects]



@router.get("", response_model=dict)
@router.get("/", response_model=dict, include_in_schema=False)
async def list_projects(
    search: str = "",
    status_filter: str = Query("", alias="status"),
    page: int = 1,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Project).options(*_project_load_options())

    if search:
        query = query.where(
            or_(Project.title.ilike(f"%{search}%"), Project.description.ilike(f"%{search}%"))
        )
    if status_filter:
        query = query.where(Project.status == status_filter)

    count_q = select(func.count()).select_from(
        select(Project.id).where(
            *([Project.title.ilike(f"%{search}%") | Project.description.ilike(f"%{search}%")] if search else []),
            *([Project.status == status_filter] if status_filter else []),
        ).subquery()
    )
    total_result = await db.execute(count_q)
    total = total_result.scalar()

    query = query.order_by(Project.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    projects = result.scalars().all()

    return {
        "items": [build_project_out(p) for p in projects],
        "total": total,
        "page": page,
        "limit": limit,
    }


@router.post("", response_model=ProjectOut, status_code=201)
@router.post("/", response_model=ProjectOut, status_code=201, include_in_schema=False)
async def create_project(
    data: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    project = Project(
        title=data.title,
        description=data.description,
        max_team_size=data.max_team_size,
        owner_id=current_user.id,
        college_id=current_user.college_id,
    )
    db.add(project)
    await db.flush()

    # Add skills
    for sid in data.skill_ids:
        db.add(ProjectSkill(project_id=project.id, skill_id=sid))

    # Add owner as team member
    tm = TeamMember(
        project_id=project.id,
        user_id=current_user.id,
        role="owner",
        status="accepted",
    )
    db.add(tm)
    await db.flush()

    result = await db.execute(
        select(Project).options(*_project_load_options()).where(Project.id == project.id)
    )
    project = result.scalar_one()
    return build_project_out(project)


@router.get("/{project_id}", response_model=ProjectOut)
async def get_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Project).options(*_project_load_options()).where(Project.id == project_id)
    )
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return build_project_out(project)


@router.put("/{project_id}", response_model=ProjectOut)
async def update_project(
    project_id: str,
    data: ProjectUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only owner can update")

    update_data = data.model_dump(exclude_unset=True)
    skill_ids = update_data.pop("skill_ids", None)
    for key, value in update_data.items():
        setattr(project, key, value)

    if skill_ids is not None:
        result = await db.execute(
            select(ProjectSkill).where(ProjectSkill.project_id == project_id)
        )
        for ps in result.scalars().all():
            await db.delete(ps)
        for sid in skill_ids:
            db.add(ProjectSkill(project_id=project_id, skill_id=sid))

    await db.flush()

    result = await db.execute(
        select(Project).options(*_project_load_options()).where(Project.id == project_id)
    )
    project = result.scalar_one()
    return build_project_out(project)


@router.post("/{project_id}/join")
async def join_project(
    project_id: str,
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Check not already a member
    result = await db.execute(
        select(TeamMember).where(
            TeamMember.project_id == project_id,
            TeamMember.user_id == current_user.id,
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Already a member or pending")

    tm = TeamMember(
        project_id=project_id,
        user_id=current_user.id,
        role="member",
        status="pending",
    )
    db.add(tm)
    return {"message": "Join request sent"}


@router.patch("/{project_id}/members/{member_id}/accept")
async def accept_member(
    project_id: str,
    member_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only owner can accept members")

    result = await db.execute(select(TeamMember).where(TeamMember.id == member_id))
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    member.status = "accepted"
    return {"message": "Member accepted"}


@router.patch("/{project_id}/members/{member_id}/reject")
async def reject_member(
    project_id: str,
    member_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only owner can reject members")

    result = await db.execute(select(TeamMember).where(TeamMember.id == member_id))
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    member.status = "rejected"
    return {"message": "Member rejected"}


@router.post("/{project_id}/tasks", response_model=TaskOut, status_code=201)
async def create_task(
    project_id: str,
    data: TaskCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")

    task = ProjectTask(
        project_id=project_id,
        title=data.title,
        description=data.description,
        assigned_to=data.assigned_to,
        due_date=data.due_date,
    )
    db.add(task)
    await db.flush()

    return TaskOut(
        id=task.id, project_id=task.project_id, title=task.title,
        description=task.description, assigned_to=task.assigned_to,
        status=task.status, due_date=task.due_date, created_at=task.created_at,
    )


@router.patch("/tasks/{task_id}", response_model=TaskOut)
async def update_task(
    task_id: str,
    data: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(ProjectTask).where(ProjectTask.id == task_id))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(task, key, value)
    await db.flush()

    return TaskOut(
        id=task.id, project_id=task.project_id, title=task.title,
        description=task.description, assigned_to=task.assigned_to,
        status=task.status, due_date=task.due_date, created_at=task.created_at,
    )


@router.post("/{project_id}/milestones", response_model=MilestoneOut, status_code=201)
async def create_milestone(
    project_id: str,
    data: MilestoneCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")

    milestone = ProjectMilestone(
        project_id=project_id,
        title=data.title,
        description=data.description,
        due_date=data.due_date,
    )
    db.add(milestone)
    await db.flush()

    return MilestoneOut(
        id=milestone.id, project_id=milestone.project_id, title=milestone.title,
        description=milestone.description, due_date=milestone.due_date,
        is_completed=milestone.is_completed,
    )


@router.patch("/milestones/{milestone_id}", response_model=MilestoneOut)
async def update_milestone(
    milestone_id: str,
    data: MilestoneUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(ProjectMilestone).where(ProjectMilestone.id == milestone_id)
    )
    milestone = result.scalar_one_or_none()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(milestone, key, value)
    await db.flush()

    return MilestoneOut(
        id=milestone.id, project_id=milestone.project_id, title=milestone.title,
        description=milestone.description, due_date=milestone.due_date,
        is_completed=milestone.is_completed,
    )


@router.get("/{project_id}/matching-students", response_model=list[StudentSearchResult])
async def get_matching_students_for_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    matches = await find_matching_students(project_id, db)
    return [StudentSearchResult(**m) for m in matches]
