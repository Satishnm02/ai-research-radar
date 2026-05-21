from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from app.services.arxiv_service import fetch_arxiv_papers
from app.services.semantic_scholar_service import fetch_semantic_scholar_papers
from app.services.paper_processor import process_papers
from app.ai.groq_service import generate_intelligence_report
import asyncio

router = APIRouter()

class CompareRequest(BaseModel):
    query_a: str
    query_b: str
    max_papers: int = 10

@router.post("/queries")
async def compare_queries(body: CompareRequest):
    """Run two research queries in parallel and return side-by-side intelligence."""
    try:
        # Run both queries in parallel
        async def run_query(q: str):
            arxiv = await fetch_arxiv_papers(q, body.max_papers // 2)
            ss = await fetch_semantic_scholar_papers(q, body.max_papers // 2)
            papers = process_papers(arxiv + ss)
            intel = await generate_intelligence_report(q, papers[:10])
            return {"query": q, "papers": papers[:10], "intelligence": intel}

        result_a, result_b = await asyncio.gather(
            run_query(body.query_a),
            run_query(body.query_b)
        )

        # Generate comparison summary
        comparison = _build_comparison(result_a, result_b)

        return {
            "query_a": result_a,
            "query_b": result_b,
            "comparison": comparison
        }
    except Exception as e:
        return {"error": str(e), "query_a": {}, "query_b": {}}

def _build_comparison(a: dict, b: dict) -> dict:
    ia = a.get("intelligence", {})
    ib = b.get("intelligence", {})
    sa = ia.get("scores", {})
    sb = ib.get("scores", {})

    winners = {}
    for key in ["momentum_score", "commercial_potential", "innovation_velocity",
                "market_readiness", "investment_attractiveness", "scalability_score"]:
        va = sa.get(key, 0)
        vb = sb.get(key, 0)
        if va > vb:
            winners[key] = "a"
        elif vb > va:
            winners[key] = "b"
        else:
            winners[key] = "tie"

    a_wins = sum(1 for v in winners.values() if v == "a")
    b_wins = sum(1 for v in winners.values() if v == "b")

    return {
        "score_winners": winners,
        "overall_winner": "a" if a_wins > b_wins else "b" if b_wins > a_wins else "tie",
        "a_wins": a_wins,
        "b_wins": b_wins,
        "verdict": f"{a['query']} leads on {a_wins} dimensions vs {b['query']} on {b_wins}"
    }