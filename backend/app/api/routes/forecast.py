from fastapi import APIRouter, HTTPException
from app.models.schemas import ForecastRequest
from app.ai.groq_service import generate_forecasts

router = APIRouter()


@router.post("/generate")
async def generate_forecast(body: ForecastRequest):
    """Generate technology forecasts from papers."""
    try:
        forecasts = await generate_forecasts(body.query, body.papers, body.horizon_years)
        return {"query": body.query, "horizon_years": body.horizon_years, "forecasts": forecasts}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))