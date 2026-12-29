from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select, func, or_
from datetime import datetime, timezone
from app.database import get_db
from app.models.user import User
from app.models.student import StudentProfile
from app.models.opportunity import Opportunity, OpportunitySkill, Application, Bookmark
from app.models.skill import Skill
from app.schemas.opportunity import (
    OpportunityCreate, OpportunityUpdate, OpportunityOut,
    ApplicationCreate, ApplicationOut, OpportunityListResponse, CompleteApplicationRequest,
)
from app.schemas.student import SkillOut
from app.utils.dependencies import get_current_user, require_student, require_admin, require_faculty_or_admin
from app.services.opportunity_aggregator import sync_live_opportunities, LATEST_SYNC_INFO

router = APIRouter(prefix="/api/opportunities", tags=["opportunities"])


def build_opportunity_out(opp, creator_name=None, is_bookmarked=False, has_applied=False):
    skills_out = []
    if opp.skills:
        for os_item in opp.skills:
            if os_item.skill:
                skills_out.append(SkillOut(id=os_item.skill.id, name=os_item.skill.name, category=os_item.skill.category))

    days_left = None
    is_expired = False
    if opp.deadline:
        now = datetime.now(timezone.utc)
        dl = opp.deadline if opp.deadline.tzinfo else opp.deadline.replace(tzinfo=timezone.utc)
        diff_sec = (dl - now).total_seconds()
        if diff_sec > 0:
            days_left = max(1, int(diff_sec // 86400) if diff_sec >= 86400 else 1)
        else:
            days_left = 0
            is_expired = True

    return OpportunityOut(
        id=opp.id,
        college_id=opp.college_id,
        title=opp.title,
        organization=opp.organization,
        description=opp.description,
        category=opp.category,
        deadline=opp.deadline,
        days_left=days_left,
        is_expired=is_expired,
        application_url=opp.application_url,
        location=opp.location,
        is_remote=opp.is_remote,
        eligibility=opp.eligibility,
        status=opp.status,
        created_by=opp.created_by,
        creator_name=creator_name or (opp.creator.full_name if opp.creator else None),
        approved_by=opp.approved_by,
        approved_at=opp.approved_at,
        skills=skills_out,
        is_bookmarked=is_bookmarked,
        has_applied=has_applied,
        created_at=opp.created_at,
        updated_at=opp.updated_at,
    )


@router.get("/applications/me", response_model=list[ApplicationOut])
async def my_applications(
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
        select(Application)
        .options(
            selectinload(Application.opportunity)
            .selectinload(Opportunity.skills)
            .selectinload(OpportunitySkill.skill)
        )
        .options(selectinload(Application.opportunity).selectinload(Opportunity.creator))
        .where(Application.student_id == profile.id)
        .order_by(Application.applied_at.desc())
    )
    apps = result.scalars().all()

    return [
        ApplicationOut(
            id=a.id,
            opportunity=build_opportunity_out(a.opportunity) if a.opportunity else None,
            status=a.status,
            notes=a.notes,
            applied_at=a.applied_at,
            completion_date=a.completion_date,
            completion_proof_url=a.completion_proof_url,
            completion_notes=a.completion_notes,
        )
        for a in apps
    ]


@router.get("/bookmarks/me", response_model=list[OpportunityOut])
async def my_bookmarks(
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
        select(Bookmark)
        .options(
            selectinload(Bookmark.opportunity)
            .selectinload(Opportunity.skills)
            .selectinload(OpportunitySkill.skill)
        )
        .options(selectinload(Bookmark.opportunity).selectinload(Opportunity.creator))
        .where(Bookmark.student_id == profile.id)
        .order_by(Bookmark.created_at.desc())
    )
    bookmarks = result.scalars().all()

    return [
        build_opportunity_out(b.opportunity, is_bookmarked=True)
        for b in bookmarks if b.opportunity
    ]


DEPT_KEYWORDS = {
    "CSE": ["software", "coding", "developer", "python", "java", "dsa", "ai", "machine learning", "web", "cloud", "backend", "frontend", "full stack", "react", "cyber", "data", "algorithm", "devops", "cs", "cse"],
    "IT": ["software", "coding", "developer", "python", "java", "web", "cloud", "information technology", "database", "sql", "full stack", "networks", "security", "data", "it"],
    "AIDS": ["ai", "artificial intelligence", "data science", "machine learning", "deep learning", "nlp", "computer vision", "python", "analytics", "tensorflow", "pytorch", "neural", "aids"],
    "ECE": ["electronics", "embedded", "vlsi", "iot", "semiconductor", "hardware", "signal", "robotics", "telecom", "circuit", "microcontroller", "verilog", "communication", "fpga", "sensors", "ece"],
    "MECH": ["mechanical", "cad", "cam", "design", "automotive", "thermal", "fluid", "manufacturing", "robotics", "solidworks", "ansys", "aerospace", "materials", "production", "dynamics", "mech"],
    "EEE": ["electrical", "power", "energy", "solar", "ev", "battery", "grid", "control", "automation", "machines", "substation", "high voltage", "circuits", "eee"],
    "CIVIL": ["civil", "structure", "construction", "concrete", "survey", "bim", "autocad", "geotechnical", "transportation", "environmental", "urban", "building", "hydraulics", "materials"],
}

@router.get("/recommended-by-category")
async def get_recommended_by_category(
    department_code: Optional[str] = Query(None, description="Department code (CSE, IT, AIDS, ECE, MECH, EEE, CIVIL)"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Returns separate recommendations for internships, hackathons, workshops, scholarships, and competitions,
    all enriched with authentic parent URLs (Unstop, official portals) and filtered/ranked by student department.
    """
    bookmarked_ids = set()
    applied_ids = set()
    active_dept_code = (department_code or "").upper().strip()

    if current_user.role == "student":
        prof_res = await db.execute(
            select(StudentProfile)
            .options(selectinload(StudentProfile.department))
            .where(StudentProfile.user_id == current_user.id)
        )
        prof = prof_res.scalar_one_or_none()
        if prof:
            bm_res = await db.execute(select(Bookmark.opportunity_id).where(Bookmark.student_id == prof.id))
            bookmarked_ids = set(bm_res.scalars().all())
            ap_res = await db.execute(select(Application.opportunity_id).where(Application.student_id == prof.id))
            applied_ids = set(ap_res.scalars().all())
            if not active_dept_code and prof.department:
                active_dept_code = (prof.department.code or "").upper().strip()

    categories = ["internship", "hackathon", "workshop", "scholarship", "competition"]
    grouped_results = {}
    now = datetime.now(timezone.utc)
    dept_keywords = DEPT_KEYWORDS.get(active_dept_code, [])

    for cat in categories:
        q = (
            select(Opportunity)
            .options(
                selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill),
                selectinload(Opportunity.creator),
            )
            .where(
                Opportunity.category == cat,
                Opportunity.status == "approved",
                or_(Opportunity.deadline.is_(None), Opportunity.deadline > now),
            )
            .order_by(Opportunity.deadline.asc().nulls_last(), Opportunity.created_at.desc())
            .limit(20)
        )
        res = await db.execute(q)
        items = res.scalars().all()

        # Score items based on department keywords
        def get_relevance_score(opp: Opportunity) -> int:
            if not dept_keywords:
                return 1
            text = f"{opp.title} {opp.organization} {opp.description or ''} {opp.eligibility or ''}".lower()
            skill_names = " ".join([os.skill.name.lower() for os in opp.skills if os.skill])
            combined = f"{text} {skill_names}"
            
            score = 0
            for kw in dept_keywords:
                if kw in combined:
                    score += 2
            
            # Universal opportunities (open to all students, STEM, all batches)
            if any(term in text for term in ["all batches", "all years", "open to all", "all disciplines", "any discipline", "stem"]):
                score += 1
            return score

        # Sort items by relevance score descending
        if dept_keywords:
            sorted_items = sorted(items, key=get_relevance_score, reverse=True)
        else:
            sorted_items = items

        grouped_results[cat] = [
            build_opportunity_out(
                opp,
                is_bookmarked=opp.id in bookmarked_ids,
                has_applied=opp.id in applied_ids,
            )
            for opp in sorted_items[:12]
        ]

    return grouped_results


@router.post("/sync-live")
async def trigger_live_sync(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Triggers an on-demand scraper run against Unstop and partner platforms
    to populate real live opportunities with direct parent URLs.
    """
    metrics = await sync_live_opportunities(db)
    return {
        "message": "Live opportunities from Unstop synchronized successfully",
        "metrics": metrics,
    }


@router.get("/sync-status")
async def get_sync_status(
    current_user: User = Depends(get_current_user),
):
    """
    Returns current sync status and last updated timestamp.
    """
    return LATEST_SYNC_INFO


@router.get("", response_model=OpportunityListResponse)
@router.get("/", response_model=OpportunityListResponse, include_in_schema=False)
async def list_opportunities(
    search: str = "",
    category: str = "",
    status_filter: str = Query("", alias="status"),
    exclude_expired: bool = True,
    page: int = 1,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Opportunity).options(
        selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill),
        selectinload(Opportunity.creator),
    )

    if search:
        query = query.where(
            or_(
                Opportunity.title.ilike(f"%{search}%"),
                Opportunity.organization.ilike(f"%{search}%"),
            )
        )
    if category:
        query = query.where(Opportunity.category == category)
    if status_filter:
        query = query.where(Opportunity.status == status_filter)
    elif exclude_expired:
        query = query.where(Opportunity.status != "expired")

    if exclude_expired:
        now = datetime.now(timezone.utc)
        query = query.where(or_(Opportunity.deadline.is_(None), Opportunity.deadline > now))

    # Count
    count_q = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_q)
    total = total_result.scalar()

    # Paginate
    query = query.order_by(Opportunity.created_at.desc())
    query = query.offset((page - 1) * limit).limit(limit)

    result = await db.execute(query)
    opps = result.scalars().all()

    # Check bookmarks/applications for students
    bookmarked_ids = set()
    applied_ids = set()
    if current_user.role == "student":
        prof_result = await db.execute(
            select(StudentProfile).where(StudentProfile.user_id == current_user.id)
        )
        profile = prof_result.scalar_one_or_none()
        if profile:
            bm_result = await db.execute(
                select(Bookmark.opportunity_id).where(Bookmark.student_id == profile.id)
            )
            bookmarked_ids = set(row[0] for row in bm_result.all())
            ap_result = await db.execute(
                select(Application.opportunity_id).where(Application.student_id == profile.id)
            )
            applied_ids = set(row[0] for row in ap_result.all())

    items = [
        build_opportunity_out(
            opp,
            is_bookmarked=opp.id in bookmarked_ids,
            has_applied=opp.id in applied_ids,
        )
        for opp in opps
    ]

    return OpportunityListResponse(items=items, total=total, page=page, limit=limit)


@router.post("", response_model=OpportunityOut, status_code=201)
@router.post("/", response_model=OpportunityOut, status_code=201, include_in_schema=False)
async def create_opportunity(
    data: OpportunityCreate,
    current_user: User = Depends(require_faculty_or_admin),
    db: AsyncSession = Depends(get_db),
):
    opp = Opportunity(
        title=data.title,
        organization=data.organization,
        description=data.description,
        category=data.category,
        deadline=data.deadline,
        application_url=data.application_url,
        location=data.location,
        is_remote=data.is_remote,
        eligibility=data.eligibility,
        status="pending",
        created_by=current_user.id,
        college_id=current_user.college_id,
    )
    db.add(opp)
    await db.flush()

    for sid in data.skill_ids:
        os_item = OpportunitySkill(opportunity_id=opp.id, skill_id=sid)
        db.add(os_item)
    await db.flush()

    # Reload
    result = await db.execute(
        select(Opportunity)
        .options(selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill))
        .options(selectinload(Opportunity.creator))
        .where(Opportunity.id == opp.id)
    )
    opp = result.scalar_one()
    return build_opportunity_out(opp)


@router.get("/{opp_id}", response_model=OpportunityOut)
async def get_opportunity(
    opp_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Opportunity)
        .options(selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill))
        .options(selectinload(Opportunity.creator))
        .where(Opportunity.id == opp_id)
    )
    opp = result.scalar_one_or_none()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    is_bookmarked = False
    has_applied = False
    if current_user.role == "student":
        prof_result = await db.execute(
            select(StudentProfile).where(StudentProfile.user_id == current_user.id)
        )
        profile = prof_result.scalar_one_or_none()
        if profile:
            bm = await db.execute(
                select(Bookmark).where(
                    Bookmark.opportunity_id == opp_id,
                    Bookmark.student_id == profile.id,
                )
            )
            is_bookmarked = bm.scalar_one_or_none() is not None
            ap = await db.execute(
                select(Application).where(
                    Application.opportunity_id == opp_id,
                    Application.student_id == profile.id,
                )
            )
            has_applied = ap.scalar_one_or_none() is not None

    return build_opportunity_out(opp, is_bookmarked=is_bookmarked, has_applied=has_applied)


@router.put("/{opp_id}", response_model=OpportunityOut)
async def update_opportunity(
    opp_id: str,
    data: OpportunityUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Opportunity).where(Opportunity.id == opp_id)
    )
    opp = result.scalar_one_or_none()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    if opp.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = data.model_dump(exclude_unset=True)
    skill_ids = update_data.pop("skill_ids", None)
    for key, value in update_data.items():
        setattr(opp, key, value)

    if skill_ids is not None:
        # Remove existing skills
        result = await db.execute(
            select(OpportunitySkill).where(OpportunitySkill.opportunity_id == opp_id)
        )
        for os_item in result.scalars().all():
            await db.delete(os_item)
        for sid in skill_ids:
            db.add(OpportunitySkill(opportunity_id=opp_id, skill_id=sid))

    await db.flush()

    result = await db.execute(
        select(Opportunity)
        .options(selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill))
        .options(selectinload(Opportunity.creator))
        .where(Opportunity.id == opp_id)
    )
    opp = result.scalar_one()
    return build_opportunity_out(opp)


@router.get("/my", response_model=list[OpportunityOut])
async def my_created_opportunities(
    current_user: User = Depends(require_faculty_or_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Opportunity)
        .options(selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill))
        .options(selectinload(Opportunity.creator))
        .where(Opportunity.created_by == current_user.id)
        .order_by(Opportunity.created_at.desc())
    )
    opps = result.scalars().all()
    return [build_opportunity_out(opp) for opp in opps]


@router.delete("/{opp_id}")
async def delete_opportunity(
    opp_id: str,
    current_user: User = Depends(require_faculty_or_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Opportunity).where(Opportunity.id == opp_id))
    opp = result.scalar_one_or_none()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    if opp.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    await db.delete(opp)
    await db.commit()
    return {"message": "Opportunity deleted"}


@router.patch("/{opp_id}/approve", response_model=OpportunityOut)
@router.post("/{opp_id}/approve", response_model=OpportunityOut)
async def approve_opportunity(
    opp_id: str,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Opportunity).where(Opportunity.id == opp_id))
    opp = result.scalar_one_or_none()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    opp.status = "approved"
    opp.approved_by = current_user.id
    opp.approved_at = datetime.now(timezone.utc)
    await db.flush()

    result = await db.execute(
        select(Opportunity)
        .options(selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill))
        .options(selectinload(Opportunity.creator))
        .where(Opportunity.id == opp_id)
    )
    opp = result.scalar_one()
    return build_opportunity_out(opp)


@router.patch("/{opp_id}/reject", response_model=OpportunityOut)
async def reject_opportunity(
    opp_id: str,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Opportunity).where(Opportunity.id == opp_id))
    opp = result.scalar_one_or_none()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    opp.status = "rejected"
    await db.flush()

    result = await db.execute(
        select(Opportunity)
        .options(selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill))
        .options(selectinload(Opportunity.creator))
        .where(Opportunity.id == opp_id)
    )
    opp = result.scalar_one()
    return build_opportunity_out(opp)


@router.post("/{opp_id}/apply", response_model=ApplicationOut, status_code=201)
async def apply_to_opportunity(
    opp_id: str,
    data: ApplicationCreate,
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    # Check opportunity exists
    result = await db.execute(select(Opportunity).where(Opportunity.id == opp_id))
    opp = result.scalar_one_or_none()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    # Check not already applied
    result = await db.execute(
        select(Application).where(
            Application.opportunity_id == opp_id,
            Application.student_id == profile.id,
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Already applied")

    app = Application(
        opportunity_id=opp_id,
        student_id=profile.id,
        notes=data.notes,
    )
    db.add(app)
    await db.flush()

    # Reload opportunity for output
    result = await db.execute(
        select(Opportunity)
        .options(selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill))
        .options(selectinload(Opportunity.creator))
        .where(Opportunity.id == opp_id)
    )
    opp = result.scalar_one()

    return ApplicationOut(
        id=app.id,
        opportunity=build_opportunity_out(opp, has_applied=True),
        status=app.status,
        notes=app.notes,
        applied_at=app.applied_at,
        completion_date=getattr(app, 'completion_date', None),
        completion_proof_url=getattr(app, 'completion_proof_url', None),
        completion_notes=getattr(app, 'completion_notes', None),
    )


@router.patch("/{opp_id}/complete", response_model=ApplicationOut)
async def mark_opportunity_complete(
    opp_id: str,
    data: CompleteApplicationRequest,
    current_user: User = Depends(require_student),
    db: AsyncSession = Depends(get_db),
):
    """Mark a student's application as completed (they finished the opportunity)."""
    result = await db.execute(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    result = await db.execute(
        select(Application).where(
            Application.opportunity_id == opp_id,
            Application.student_id == profile.id,
        )
    )
    application = result.scalar_one_or_none()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found — apply first")

    if application.status == 'completed':
        raise HTTPException(status_code=400, detail="Already marked as completed")

    application.status = 'completed'
    application.completion_date = datetime.now(timezone.utc)
    if data.completion_proof_url:
        application.completion_proof_url = data.completion_proof_url
    if data.completion_notes:
        application.completion_notes = data.completion_notes

    await db.flush()

    # Reload opportunity
    result = await db.execute(
        select(Opportunity)
        .options(selectinload(Opportunity.skills).selectinload(OpportunitySkill.skill))
        .options(selectinload(Opportunity.creator))
        .where(Opportunity.id == opp_id)
    )
    opp = result.scalar_one_or_none()

    return ApplicationOut(
        id=application.id,
        opportunity=build_opportunity_out(opp, has_applied=True) if opp else None,
        status=application.status,
        notes=application.notes,
        applied_at=application.applied_at,
        completion_date=application.completion_date,
        completion_proof_url=application.completion_proof_url,
        completion_notes=application.completion_notes,
    )


@router.post("/{opp_id}/bookmark")
async def toggle_bookmark(
    opp_id: str,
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
        select(Bookmark).where(
            Bookmark.opportunity_id == opp_id,
            Bookmark.student_id == profile.id,
        )
    )
    existing = result.scalar_one_or_none()

    if existing:
        await db.delete(existing)
        return {"bookmarked": False}
    else:
        bm = Bookmark(opportunity_id=opp_id, student_id=profile.id)
        db.add(bm)
        return {"bookmarked": True}
