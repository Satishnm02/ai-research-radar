from fastapi import APIRouter, HTTPException
from app.models.schemas import AnalysisRequest
from app.ai.groq_service import generate_contradictions

router = APIRouter()


@router.post("/contradictions")
async def contradiction_analysis(body: AnalysisRequest):
    """Deep contradiction analysis on provided papers."""
    try:
        contradictions = await generate_contradictions(body.query, body.papers)
        return {"query": body.query, "contradictions": contradictions, "count": len(contradictions)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))