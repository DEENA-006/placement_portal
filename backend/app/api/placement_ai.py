from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from app.services.placement_ai_service import PlacementAIService
from app.utils.dependencies import get_current_user_optional
from app.models.user import User

router = APIRouter(prefix="/api/placements", tags=["placements-ai"])


class PlacementAIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, description="Student's message or interview response")
    mode: str = Field("mentor", description="Coaching mode: mentor, technical, hr, gd, aptitude")
    department: str = Field("CS / IT", description="Student's engineering department")
    target_company: str = Field("General", description="Target company, e.g. TCS, Amazon, Zoho")
    conversation_history: Optional[List[Dict[str, str]]] = None
    custom_api_key: Optional[str] = None


class PlacementAIChatResponse(BaseModel):
    reply: str
    score: Optional[float] = None
    feedback: Optional[Dict[str, Any]] = None
    mode: str
    source: str


@router.post("/ai-chat", response_model=PlacementAIChatResponse)
async def placement_ai_chat(
    req: PlacementAIChatRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """
    Placement AI Coach endpoint.
    Guides students through aptitude, technical branch screening, GD debate, and mock HR rounds.
    """
    try:
        result = await PlacementAIService.chat(
            message=req.message,
            mode=req.mode,
            department=req.department,
            target_company=req.target_company,
            conversation_history=req.conversation_history,
            custom_api_key=req.custom_api_key,
        )
        return PlacementAIChatResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Placement Coach error: {str(e)}")


@router.get("/ai-mock-question")
async def get_mock_question(
    mode: str = Query("hr", description="Interview mode: hr, technical, gd, aptitude"),
    department: str = Query("CS / IT", description="Engineering branch"),
    company: str = Query("General", description="Target company"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """Generates a realistic mock question for the specified round and department."""
    return PlacementAIService.get_mock_question(mode=mode, department=department, company=company)


@router.get("/ai-status")
async def get_ai_status(current_user: Optional[User] = Depends(get_current_user_optional)):
    """Returns the active AI configuration and supported modes."""
    gemini_configured = bool(PlacementAIService.get_api_key())
    return {
        "status": "online",
        "gemini_live": gemini_configured,
        "engine": "Google Gemini" if gemini_configured else "Campus360 Placement Intelligence Engine",
        "supported_modes": [
            {"key": "mentor", "label": "Placement Copilot", "description": "Strategy, company hiring roadmaps, and profile guidance"},
            {"key": "technical", "label": "Technical Screener", "description": "Branch-specific coding, DSA, and core technical interview questions"},
            {"key": "hr", "label": "Mock HR Interview", "description": "Interactive behavioral interview with real-time STAR scoring"},
            {"key": "gd", "label": "GD Debate Partner", "description": "Structured arguments FOR/AGAINST, opening speech, and data points"},
            {"key": "aptitude", "label": "Aptitude Solver", "description": "Step-by-step mathematical logic and 20-second shortcut tricks"},
        ],
        "departments": ["CS / IT", "Electronics (ECE)", "Mechanical", "Electrical (EEE)", "Civil"],
        "popular_companies": [
            "TCS", "Infosys", "Wipro", "Cognizant", "Accenture",
            "Amazon", "Google", "Microsoft", "Zoho", "Deloitte", "Freshworks"
        ],
    }
