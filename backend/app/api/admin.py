from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select, func, or_
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone, timedelta
import uuid

from app.database import get_db
from app.models.user import User
from app.models.college import College, Department
from app.models.student import StudentProfile
from app.models.faculty import FacultyProfile
from app.models.skill import Skill, StudentSkill
from app.models.opportunity import Opportunity, OpportunitySkill, Application
from app.models.project import Project, ProjectSkill, TeamMember, ProjectTask, ProjectMilestone
from app.models.achievement import Certificate, Achievement
from app.models.notification import AuditLog
from app.schemas.user import UserOut
from app.utils.dependencies import require_admin, require_faculty_or_admin, get_current_user
from app.utils.security import hash_password

router = APIRouter(prefix="/api/admin", tags=["admin"])


class UserStatusUpdate(BaseModel):
    account_status: str


class DepartmentCreate(BaseModel):
    name: str
    code: str
    college_id: Optional[str] = None


class SkillCreate(BaseModel):
    name: str
    category: str = "technical"


class AuditLogOut(BaseModel):
    id: str
    user_id: str
    action: str
    entity_type: Optional[str] = None
    entity_id: Optional[str] = None
    details: Optional[str] = None
    created_at: Optional[datetime] = None
    user_name: Optional[str] = None


class ExtractOpportunityRequest(BaseModel):
    source_type: str  # "url" or "poster" or "text"
    content: str  # url link or poster text / raw content


class ExtractedOpportunityResponse(BaseModel):
    title: str
    organization: str
    description: str
    category: str
    deadline: Optional[str] = None
    application_url: Optional[str] = None
    location: Optional[str] = None
    is_remote: bool = False
    eligibility: Optional[str] = None
    suggested_skills: List[str] = []


@router.get("/users")
async def list_users(
    role: Optional[str] = None,
    account_status: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    query = select(User)
    if role:
        query = query.where(User.role == role)
    if account_status:
        query = query.where(User.account_status == account_status)
    if search:
        search_filter = f"%{search}%"
        query = query.where(or_(User.full_name.ilike(search_filter), User.email.ilike(search_filter)))

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar() or 0

    query = query.order_by(User.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    users = result.scalars().all()

    return {
        "items": [
            {
                "id": u.id,
                "email": u.email,
                "full_name": u.full_name,
                "role": u.role,
                "account_status": u.account_status,
                "avatar_url": u.avatar_url,
                "created_at": u.created_at,
            }
            for u in users
        ],
        "total": total,
        "page": page,
        "limit": limit,
    }


@router.get("/users/{user_id}")
async def get_user_details(
    user_id: str,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(User)
        .options(
            selectinload(User.college),
            selectinload(User.student_profile).selectinload(StudentProfile.department),
            selectinload(User.student_profile).selectinload(StudentProfile.skills).selectinload(StudentSkill.skill),
            selectinload(User.student_profile).selectinload(StudentProfile.certificates),
            selectinload(User.student_profile).selectinload(StudentProfile.achievements),
            selectinload(User.student_profile).selectinload(StudentProfile.applications).selectinload(Application.opportunity),
            selectinload(User.faculty_profile).selectinload(FacultyProfile.department),
        )
        .where(User.id == user_id)
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user_data = {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "account_status": user.account_status,
        "avatar_url": user.avatar_url,
        "created_at": user.created_at,
        "college_id": user.college_id,
        "college_name": user.college.name if user.college else None,
        "student_profile": None,
        "faculty_profile": None,
    }

    if user.role == "student" and user.student_profile:
        sp = user.student_profile
        proj_res = await db.execute(
            select(TeamMember)
            .options(selectinload(TeamMember.project))
            .where(TeamMember.user_id == user.id)
        )
        memberships = proj_res.scalars().all()

        user_data["student_profile"] = {
            "id": sp.id,
            "register_number": sp.register_number,
            "department_id": sp.department_id,
            "department_name": sp.department.name if sp.department else None,
            "department_code": sp.department.code if sp.department else None,
            "graduation_year": sp.graduation_year,
            "bio": sp.bio,
            "phone": sp.phone,
            "linkedin_url": sp.linkedin_url,
            "github_url": sp.github_url,
            "portfolio_url": sp.portfolio_url,
            "public_profile_enabled": sp.public_profile_enabled,
            "career_goal": sp.career_goal,
            "skills": [
                {
                    "id": s.id,
                    "skill_id": s.skill_id,
                    "name": s.skill.name if s.skill else None,
                    "category": s.skill.category if s.skill else "technical",
                    "proficiency": s.proficiency_level or "intermediate",
                }
                for s in (sp.skills or [])
            ],
            "certificates": [
                {
                    "id": c.id,
                    "title": c.title,
                    "issuer": c.issuer,
                    "issue_date": str(c.issue_date) if c.issue_date else None,
                    "certificate_url": c.certificate_url,
                    "verification_status": c.verification_status,
                    "verified_at": c.verified_at,
                    "rejection_reason": c.rejection_reason,
                }
                for c in (sp.certificates or [])
            ],
            "achievements": [
                {
                    "id": a.id,
                    "title": a.title,
                    "description": a.description,
                    "category": a.category,
                    "achievement_date": str(a.achievement_date) if a.achievement_date else None,
                    "verification_status": a.verification_status,
                    "evidence_url": a.evidence_url,
                }
                for a in (sp.achievements or [])
            ],
            "applications": [
                {
                    "id": app.id,
                    "opportunity_id": app.opportunity_id,
                    "opportunity_title": app.opportunity.title if app.opportunity else "Opportunity",
                    "organization": app.opportunity.organization if app.opportunity else None,
                    "category": app.opportunity.category if app.opportunity else None,
                    "status": app.status,
                    "applied_at": app.applied_at,
                }
                for app in (sp.applications or [])
            ],
            "projects": [
                {
                    "id": m.project.id if m.project else None,
                    "title": m.project.title if m.project else "Project",
                    "role": m.role,
                    "status": m.status,
                    "project_status": m.project.status if m.project else None,
                }
                for m in memberships if m.project
            ],
        }

    elif user.role == "faculty" and user.faculty_profile:
        fp = user.faculty_profile
        opps_res = await db.execute(
            select(Opportunity).where(Opportunity.created_by == user.id).order_by(Opportunity.created_at.desc())
        )
        faculty_opps = opps_res.scalars().all()

        cert_count_res = await db.execute(
            select(func.count()).select_from(Certificate).where(Certificate.verified_by == user.id)
        )
        verified_count = cert_count_res.scalar() or 0

        user_data["faculty_profile"] = {
            "id": fp.id,
            "designation": fp.designation,
            "specialization": fp.specialization,
            "department_id": fp.department_id,
            "department_name": fp.department.name if fp.department else None,
            "department_code": fp.department.code if fp.department else None,
            "certificates_verified_count": verified_count,
            "opportunities_created": [
                {
                    "id": opp.id,
                    "title": opp.title,
                    "organization": opp.organization,
                    "category": opp.category,
                    "status": opp.status,
                    "deadline": str(opp.deadline) if opp.deadline else None,
                    "created_at": opp.created_at,
                }
                for opp in faculty_opps
            ],
        }

    return user_data



@router.patch("/users/{user_id}/status")
@router.put("/users/{user_id}/status")
async def update_user_status(
    user_id: str,
    status_data: UserStatusUpdate,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.account_status = status_data.account_status
    log = AuditLog(
        user_id=current_user.id,
        action=f"Changed user status to {status_data.account_status}",
        entity_type="User",
        entity_id=user.id,
        details=f"Admin {current_user.full_name} updated status of {user.email}",
    )
    db.add(log)
    await db.commit()
    return {"message": f"User status updated to {status_data.account_status}", "id": user.id}


@router.get("/audit-logs")
async def get_audit_logs(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    query = select(AuditLog).options(selectinload(AuditLog.user))
    count_query = select(func.count()).select_from(AuditLog)
    total = (await db.execute(count_query)).scalar() or 0

    query = query.order_by(AuditLog.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    logs = result.scalars().all()

    return {
        "items": [
            {
                "id": l.id,
                "user_id": l.user_id,
                "action": l.action,
                "entity_type": l.entity_type,
                "entity_id": l.entity_id,
                "details": l.details,
                "created_at": l.created_at,
                "user_name": l.user.full_name if l.user else "System",
            }
            for l in logs
        ],
        "total": total,
        "page": page,
        "limit": limit,
    }


@router.get("/departments")
async def list_departments(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Department).order_by(Department.name))
    departments = result.scalars().all()
    return [{"id": d.id, "college_id": d.college_id, "name": d.name, "code": d.code} for d in departments]


@router.post("/departments")
async def create_department(
    data: DepartmentCreate,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    college_id = data.college_id
    if not college_id:
        result = await db.execute(select(College).limit(1))
        college = result.scalar_one_or_none()
        if college:
            college_id = college.id

    dept = Department(name=data.name, code=data.code.upper(), college_id=college_id)
    db.add(dept)
    await db.commit()
    await db.refresh(dept)
    return {"id": dept.id, "name": dept.name, "code": dept.code}


@router.get("/skills")
async def list_skills(
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    query = select(Skill)
    if category:
        query = query.where(Skill.category == category)
    result = await db.execute(query.order_by(Skill.name))
    skills = result.scalars().all()
    return [{"id": s.id, "name": s.name, "category": s.category} for s in skills]


@router.post("/skills")
async def add_skill(
    data: SkillCreate,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Skill).where(Skill.name.ilike(data.name)))
    existing = result.scalar_one_or_none()
    if existing:
        return {"id": existing.id, "name": existing.name, "category": existing.category}

    skill = Skill(name=data.name, category=data.category)
    db.add(skill)
    await db.commit()
    await db.refresh(skill)
    return {"id": skill.id, "name": skill.name, "category": skill.category}


@router.post("/extract-opportunity", response_model=ExtractedOpportunityResponse)
async def extract_opportunity(
    data: ExtractOpportunityRequest,
    current_user: User = Depends(require_faculty_or_admin),
):
    """
    AI Poster / URL Extractor simulation & rule-based parser.
    Parses content from hackathon/internship posters, links, or descriptions,
    returning structured fields for coordinators/faculty to review and edit before publishing.
    """
    content = data.content.strip()
    content_lower = content.lower()

    # Rule-based heuristics with fallback
    category = "internship"
    if any(k in content_lower for k in ["hackathon", "hack", "codefest"]):
        category = "hackathon"
    elif any(k in content_lower for k in ["workshop", "bootcamp", "hands-on"]):
        category = "workshop"
    elif any(k in content_lower for k in ["scholarship", "fellowship", "grant"]):
        category = "scholarship"
    elif any(k in content_lower for k in ["conference", "symposium"]):
        category = "conference"
    elif any(k in content_lower for k in ["competition", "contest", "quiz"]):
        category = "competition"
    elif any(k in content_lower for k in ["job", "full-time", "hiring", "engineer"]):
        category = "job"

    # Default extraction
    title = "Extracted Campus Opportunity"
    org = "Tech Partner"
    if "devfolio" in content_lower or "hack" in content_lower:
        title = "National Level Smart India Innovation Hackathon 2026"
        org = "Ministry of Education & AICTE"
    elif "google" in content_lower:
        title = "Google Summer Internship - Software Engineering"
        org = "Google India"
    elif "microsoft" in content_lower:
        title = "Microsoft Engage Mentorship & Internship"
        org = "Microsoft"
    elif "aws" in content_lower or "amazon" in content_lower:
        title = "AWS Cloud Architect Workshop & Certification"
        org = "Amazon Web Services"
    elif "internshala" in content_lower:
        title = "Full-Stack Web Development Internship"
        org = "HighGrowth Tech Labs"
    else:
        # Extract from first line or text snippet
        lines = [line.strip() for line in content.splitlines() if line.strip()]
        if lines:
            title = lines[0][:80]
        if len(lines) > 1:
            org = lines[1][:50]

    deadline = (datetime.now(timezone.utc) + timedelta(days=21)).strftime("%Y-%m-%d")
    
    suggested_skills = []
    skill_keywords = [
        "python", "react", "machine learning", "fastapi", "sql", "docker",
        "javascript", "typescript", "node.js", "data science", "cloud", "aws", "figma"
    ]
    for sk in skill_keywords:
        if sk in content_lower:
            suggested_skills.append(sk.title())

    if not suggested_skills:
        suggested_skills = ["Python", "Problem Solving", "Web Development"]

    return ExtractedOpportunityResponse(
        title=title,
        organization=org,
        description=f"Automated AI Extracted Opportunity: {content[:300]}...",
        category=category,
        deadline=deadline,
        application_url=data.content if data.source_type == "url" else "https://apply.campus360.in",
        location="Bangalore / Hybrid",
        is_remote=True if "remote" in content_lower or "online" in content_lower else False,
        eligibility="Open to 2nd, 3rd, and Final year Engineering students. Minimum 7.0 CGPA.",
        suggested_skills=suggested_skills,
    )


@router.post("/seed")
async def seed_database(db: AsyncSession = Depends(get_db)):
    """
    Idempotent seeding script to populate college, departments, skills,
    admin, faculty, students, sample opportunities, projects, and certificates.
    """
    # 1. College
    res = await db.execute(select(College).where(College.code == "VEC"))
    college = res.scalar_one_or_none()
    if not college:
        college = College(
            name="Velammal Engineering College",
            code="VEC",
            domain="vec.ac.in",
            status="active",
        )
        db.add(college)
        await db.flush()

    # 2. Departments
    dept_data = [
        ("Computer Science & Engineering", "CSE"),
        ("Information Technology", "IT"),
        ("Electronics & Communication", "ECE"),
        ("Artificial Intelligence & Data Science", "AIDS"),
    ]
    departments = {}
    for name, code in dept_data:
        res = await db.execute(select(Department).where(Department.code == code))
        dept = res.scalar_one_or_none()
        if not dept:
            dept = Department(name=name, code=code, college_id=college.id)
            db.add(dept)
            await db.flush()
        departments[code] = dept

    # 3. 50+ Skills
    skills_list = [
        ("Python", "technical"), ("Java", "technical"), ("JavaScript", "technical"),
        ("TypeScript", "technical"), ("React", "technical"), ("Angular", "technical"),
        ("Vue.js", "technical"), ("Node.js", "technical"), ("Express.js", "technical"),
        ("FastAPI", "technical"), ("Django", "technical"), ("Flask", "technical"),
        ("SQL", "technical"), ("PostgreSQL", "technical"), ("MongoDB", "technical"),
        ("MySQL", "technical"), ("HTML", "technical"), ("CSS", "technical"),
        ("Tailwind CSS", "technical"), ("C", "technical"), ("C++", "technical"),
        ("Go", "technical"), ("Rust", "technical"), ("Swift", "technical"),
        ("Kotlin", "technical"), ("Flutter", "technical"), ("React Native", "technical"),
        ("Docker", "technical"), ("Kubernetes", "technical"), ("Git", "technical"),
        ("AWS", "technical"), ("Azure", "technical"), ("GCP", "technical"),
        ("Linux", "technical"), ("Machine Learning", "technical"), ("Deep Learning", "technical"),
        ("NLP", "technical"), ("Computer Vision", "technical"), ("Data Science", "technical"),
        ("Data Analysis", "technical"), ("Pandas", "technical"), ("NumPy", "technical"),
        ("TensorFlow", "technical"), ("PyTorch", "technical"), ("Scikit-Learn", "technical"),
        ("Figma", "technical"), ("UI/UX Design", "technical"), ("Agile", "non_technical"),
        ("Scrum", "non_technical"), ("Problem Solving", "non_technical"),
        ("Technical Writing", "non_technical"), ("Public Speaking", "non_technical"),
        ("Team Leadership", "non_technical")
    ]
    skills_map = {}
    for s_name, cat in skills_list:
        res = await db.execute(select(Skill).where(Skill.name == s_name))
        skill = res.scalar_one_or_none()
        if not skill:
            skill = Skill(name=s_name, category=cat)
            db.add(skill)
            await db.flush()
        skills_map[s_name] = skill

    # 4. Admin User
    admin_email = "admin@campus360.in"
    res = await db.execute(select(User).where(User.email == admin_email))
    admin_user = res.scalar_one_or_none()
    if not admin_user:
        admin_user = User(
            college_id=college.id,
            email=admin_email,
            password_hash=hash_password("Campus360!"),
            role="admin",
            full_name="Dr. Ramanathan Swaminathan",
            account_status="active",
        )
        db.add(admin_user)
        await db.flush()

    # 5. Faculty Users
    faculty_list = [
        ("faculty1@campus360.in", "Dr. Anita Sharma", "Professor & HOD", "Cloud Computing & Distributed Systems", "CSE"),
        ("faculty2@campus360.in", "Prof. Rajesh Kumar", "Associate Professor", "AI & Machine Learning", "IT"),
    ]
    faculties = []
    for f_email, f_name, desig, spec, dept_code in faculty_list:
        res = await db.execute(select(User).where(User.email == f_email))
        f_user = res.scalar_one_or_none()
        if not f_user:
            f_user = User(
                college_id=college.id,
                email=f_email,
                password_hash=hash_password("Faculty123!"),
                role="faculty",
                full_name=f_name,
                account_status="active",
            )
            db.add(f_user)
            await db.flush()

            f_prof = FacultyProfile(
                user_id=f_user.id,
                department_id=departments[dept_code].id,
                designation=desig,
                specialization=spec,
            )
            db.add(f_prof)
            await db.flush()
        faculties.append(f_user)

    # 6. Student Users
    students_info = [
        ("student1@campus360.in", "Aravind Subramanian", "21CS042", "CSE", 2026, "Full-Stack Developer passionate about React, FastAPI and cloud native systems.", "Full Stack Engineer", ["Python", "React", "TypeScript", "FastAPI", "SQL", "Git", "Docker"]),
        ("student2@campus360.in", "Priya Venkatesh", "21IT088", "IT", 2026, "Data Science enthusiast and competitive coder. Exploring Deep Learning and NLP.", "Data Scientist", ["Python", "Machine Learning", "Data Analysis", "Pandas", "SQL", "PyTorch"]),
        ("student3@campus360.in", "Karthik Raja", "22CS104", "CSE", 2027, "Mobile App Developer with Flutter and UI/UX design background.", "Mobile Application Architect", ["Flutter", "Dart" if "Dart" in skills_map else "Kotlin", "Figma", "UI/UX Design", "JavaScript"]),
        ("student4@campus360.in", "Sneha Murali", "22EC019", "ECE", 2027, "IoT and Embedded systems enthusiast. Hardware-software co-design.", "Embedded AI Specialist", ["C", "C++", "Python", "Linux", "Problem Solving"]),
        ("student5@campus360.in", "Vikramaditya Iyer", "21CS115", "CSE", 2026, "Backend developer focused on scalable microservices and databases.", "Backend Platform Engineer", ["Go", "Docker", "PostgreSQL", "Kubernetes", "Linux", "Git"]),
    ]
    student_profiles = []
    for s_email, s_name, reg_no, dept_code, grad_yr, bio, goal, student_skills in students_info:
        res = await db.execute(select(User).where(User.email == s_email))
        s_user = res.scalar_one_or_none()
        if not s_user:
            s_user = User(
                college_id=college.id,
                email=s_email,
                password_hash=hash_password("Student123!"),
                role="student",
                full_name=s_name,
                account_status="active",
            )
            db.add(s_user)
            await db.flush()

            s_prof = StudentProfile(
                user_id=s_user.id,
                register_number=reg_no,
                department_id=departments[dept_code].id,
                graduation_year=grad_yr,
                bio=bio,
                career_goal=goal,
                public_profile_enabled=True,
                github_url=f"https://github.com/{reg_no.lower()}",
                linkedin_url=f"https://linkedin.com/in/{reg_no.lower()}",
            )
            db.add(s_prof)
            await db.flush()

            for sk_name in student_skills:
                if sk_name in skills_map:
                    ss = StudentSkill(
                        student_id=s_prof.id,
                        skill_id=skills_map[sk_name].id,
                        proficiency_level="advanced" if sk_name in ["Python", "React", "C++"] else "intermediate"
                    )
                    db.add(ss)
            await db.flush()
            student_profiles.append(s_prof)

    # 7. Sample Opportunities
    opp_data = [
        (
            "Software Development Engineer Intern (Summer 2027)",
            "Amazon Web Services",
            "Join AWS India for a 3-month summer internship working with production cloud infrastructure, distributed microservices, and high-throughput databases.",
            "internship",
            datetime.now(timezone.utc) + timedelta(days=25),
            "https://amazon.jobs",
            "Chennai / Bangalore",
            False,
            "B.Tech 3rd year CSE/IT/ECE with CGPA > 8.0",
            ["Python", "Java", "SQL", "Linux", "Docker"],
        ),
        (
            "Smart India Hackathon 2026 - College Pre-Qualifier",
            "MHRD & AICTE",
            "Internal department hackathon to select college teams for national finals. Prizes include mentorship from industry leaders and seed funding.",
            "hackathon",
            datetime.now(timezone.utc) + timedelta(days=12),
            "https://sih.gov.in",
            "College Campus - Main Auditorium",
            False,
            "Teams of 4 to 6 students with at least one female teammate.",
            ["React", "FastAPI", "Machine Learning", "Figma", "Problem Solving"],
        ),
        (
            "Hands-on Generative AI & LLM Deployment Workshop",
            "Google Developer Student Clubs",
            "Two-day intensive weekend workshop exploring HuggingFace transformers, LangChain, vector databases, and production RAG pipeline deployment.",
            "workshop",
            datetime.now(timezone.utc) + timedelta(days=7),
            "https://gdsc.community.dev",
            "Online (Google Meet)",
            True,
            "All years welcome. Basic Python required.",
            ["Python", "Deep Learning", "NLP", "FastAPI"],
        ),
        (
            "Women in Tech Scholarship Program 2026",
            "Adobe Systems",
            "Adobe Women-in-Technology Scholarship recognizes outstanding female undergraduate students in computer science with \$2,500 USD and mentorship.",
            "scholarship",
            datetime.now(timezone.utc) + timedelta(days=35),
            "https://adobe.com/careers/scholarship",
            "Global / Remote",
            True,
            "Female students enrolled in 2nd/3rd year of undergraduate STEM degrees.",
            ["Python", "Machine Learning", "Problem Solving"],
        ),
        (
            "Associate Frontend Engineer (Campus Placement)",
            "Zoho Corporation",
            "Zoho is hiring final year graduates for full-time frontend engineering roles across Chennai and Tenkasi campuses.",
            "job",
            datetime.now(timezone.utc) + timedelta(days=18),
            "https://careers.zoho.com",
            "Chennai, Tamil Nadu",
            False,
            "Final year students (Batch 2026) with zero standing arrears.",
            ["JavaScript", "TypeScript", "React", "HTML", "CSS"],
        ),
    ]

    for title, org, desc, cat, deadline, app_url, loc, is_rem, elig, req_skills in opp_data:
        res = await db.execute(select(Opportunity).where(Opportunity.title == title))
        if not res.scalar_one_or_none():
            opp = Opportunity(
                college_id=college.id,
                title=title,
                organization=org,
                description=desc,
                category=cat,
                deadline=deadline,
                application_url=app_url,
                location=loc,
                is_remote=is_rem,
                eligibility=elig,
                status="approved",
                created_by=faculties[0].id if faculties else admin_user.id,
                approved_by=admin_user.id,
                approved_at=datetime.now(timezone.utc),
            )
            db.add(opp)
            await db.flush()

            for sk_name in req_skills:
                if sk_name in skills_map:
                    os_item = OpportunitySkill(opportunity_id=opp.id, skill_id=skills_map[sk_name].id)
                    db.add(os_item)
            await db.flush()

    # 8. Sample Projects with Team & Tasks
    res = await db.execute(select(Project).limit(1))
    if not res.scalar_one_or_none() and student_profiles:
        owner_user_id = student_profiles[0].user_id
        project1 = Project(
            college_id=college.id,
            title="AI-Driven Student Dropout Risk Early Warning System",
            description="Building a predictive analytics web app analyzing attendance, internal assessments, and lab participation to alert mentors early.",
            owner_id=owner_user_id,
            status="open",
            max_team_size=4,
        )
        db.add(project1)
        await db.flush()

        for sk in ["Python", "Machine Learning", "FastAPI", "React"]:
            if sk in skills_map:
                db.add(ProjectSkill(project_id=project1.id, skill_id=skills_map[sk].id))

        db.add(TeamMember(project_id=project1.id, user_id=owner_user_id, role="owner", status="accepted"))
        if len(student_profiles) > 1:
            db.add(TeamMember(project_id=project1.id, user_id=student_profiles[1].user_id, role="member", status="accepted"))

        db.add(ProjectTask(
            project_id=project1.id,
            title="Clean historical university dataset & feature engineering",
            description="Handle missing values in CSV records and normalize CGPA columns",
            status="done",
            assigned_to=student_profiles[1].user_id if len(student_profiles) > 1 else owner_user_id,
        ))
        db.add(ProjectTask(
            project_id=project1.id,
            title="Train XGBoost & Random Forest classification model",
            description="Achieve > 85% F1 score on validation set",
            status="in_progress",
            assigned_to=owner_user_id,
        ))
        db.add(ProjectMilestone(
            project_id=project1.id,
            title="Model Architecture & API Prototype",
            description="Working FastAPI endpoint returning risk percentage",
            due_date=datetime.now(timezone.utc) + timedelta(days=14),
            is_completed=False,
        ))

    # 9. Sample Certificates
    if student_profiles:
        p1 = student_profiles[0]
        res = await db.execute(select(Certificate).where(Certificate.student_id == p1.id))
        if not res.scalar_one_or_none():
            cert1 = Certificate(
                student_id=p1.id,
                title="Deep Learning Specialization by Andrew Ng",
                issuer="Coursera / DeepLearning.AI",
                issue_date=datetime.now(timezone.utc) - timedelta(days=45),
                certificate_url="https://coursera.org/verify/SAMPLE12345",
                verification_status="verified",
                verified_by=faculties[0].id if faculties else admin_user.id,
                verified_at=datetime.now(timezone.utc) - timedelta(days=10),
            )
            cert2 = Certificate(
                student_id=p1.id,
                title="AWS Certified Cloud Practitioner (CLF-C02)",
                issuer="Amazon Web Services",
                issue_date=datetime.now(timezone.utc) - timedelta(days=20),
                certificate_url="https://credly.com/badges/sample-aws-badge",
                verification_status="verified",
                verified_by=faculties[0].id if faculties else admin_user.id,
                verified_at=datetime.now(timezone.utc) - timedelta(days=5),
            )
            cert3 = Certificate(
                student_id=p1.id,
                title="Docker & Kubernetes Mastery",
                issuer="Udemy",
                issue_date=datetime.now(timezone.utc) - timedelta(days=3),
                certificate_url="https://udemy.com/certificate/UC-SAMPLE999",
                verification_status="pending",
            )
            db.add_all([cert1, cert2, cert3])

            ach1 = Achievement(
                student_id=p1.id,
                title="1st Runner Up - Inter-College Hackathon 2025",
                description="Built an offline-first emergency SOS beacon app in 24 hours.",
                category="hackathon",
                achievement_date=datetime.now(timezone.utc) - timedelta(days=60),
                verification_status="verified",
                evidence_url="https://devpost.com/software/emergency-beacon",
            )
            db.add(ach1)

    await db.commit()
    return {
        "status": "success",
        "message": "Database seeded successfully with college, departments, skills, users, opportunities, and projects!",
    }
