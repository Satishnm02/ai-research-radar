from fastapi import APIRouter, HTTPException
from app.models.schemas import StartupRequest
from app.ai.groq_service import generate_startup_opportunities

router = APIRouter()


@router.post("/generate")
async def generate_startups(body: StartupRequest):
    """Generate startup opportunities from research papers."""
    try:
        startups = await generate_startup_opportunities(body.query, body.papers, body.count)
        return {"query": body.query, "startups": startups, "count": len(startups)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))