from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio

from app.config import settings
from app.database import init_db, async_session
from app.api.auth import router as auth_router
from app.api.students import router as students_router
from app.api.opportunities import router as opportunities_router
from app.api.projects import router as projects_router
from app.api.achievements import router as achievements_router
from app.api.analytics import router as analytics_router
from app.api.admin import router as admin_router, seed_database
from app.api.placement_ai import router as placement_ai_router
from app.services.opportunity_aggregator import run_10_hour_sync_loop, sync_live_opportunities


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: initialize database tables
    await init_db()
    # Seed default data on startup
    async with async_session() as session:
        try:
            await seed_database(session)
        except Exception as e:
            print(f"Startup seed notice: {e}")

    # Initial sync with Unstop and start 10-hour periodic worker
    try:
        async with async_session() as session:
            await sync_live_opportunities(session)
    except Exception as e:
        print(f"Initial Unstop sync notice: {e}")

    sync_task = asyncio.create_task(run_10_hour_sync_loop())

    yield
    # Shutdown logic
    sync_task.cancel()


app = FastAPI(
    title="Campus360 API",
    description="Campus Operations & Student Success Platform - REST API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows frontend in dev or staging
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all API routers
app.include_router(auth_router)
app.include_router(students_router)
app.include_router(opportunities_router)
app.include_router(projects_router)
app.include_router(achievements_router)
app.include_router(analytics_router)
app.include_router(admin_router)
app.include_router(placement_ai_router)


@app.get("/api/skills")
async def get_all_skills():
    from app.models.skill import Skill
    from sqlalchemy import select
    async with async_session() as session:
        result = await session.execute(select(Skill).order_by(Skill.name))
        skills = result.scalars().all()
        return [{"id": s.id, "name": s.name, "category": s.category} for s in skills]



@app.get("/")
async def root():
    return {
        "name": "Campus360 API",
        "version": "1.0.0",
        "tagline": "One Campus. Connected Opportunities. Verified Growth.",
        "status": "online",
        "color_theme": "Emerald Green (#10B981)",
    }


@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}
