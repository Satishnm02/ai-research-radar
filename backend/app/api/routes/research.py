import asyncio
from fastapi import APIRouter, HTTPException, Request
from app.models.schemas import ResearchQuery, ResearchQueryResponse, TrendingResponse
from app.services.arxiv_service import fetch_arxiv_papers
from app.services.semantic_scholar_service import fetch_semantic_scholar_papers
from app.services.crossref_service import fetch_crossref_papers
from app.services.paper_processor import process_papers
from app.rag.retriever import retrieve_relevant_papers
from app.ai.groq_service import generate_intelligence_report
from app.core.cache import get_cached, set_cached

router = APIRouter()


@router.post("/query")
async def research_query(body: ResearchQuery):
    """
    Main endpoint: multi-source paper fetch + RAG retrieval + AI synthesis.
    """
    cache_key_params = {"query": body.query, "max": body.max_papers}

    # Check cache
    if body.use_cache:
        cached = get_cached("research_query", cache_key_params)
        if cached:
            cached["cached"] = True
            return cached

    try:
        # 1. Fetch papers from all sources concurrently
        per_source = max(body.max_papers // 3, 5)
        arxiv_task = fetch_arxiv_papers(body.query, per_source)
        ss_task = fetch_semantic_scholar_papers(body.query, per_source)
        cr_task = fetch_crossref_papers(body.query, per_source // 2)

        arxiv_papers, ss_papers, cr_papers = await asyncio.gather(
            arxiv_task, ss_task, cr_task, return_exceptions=True
        )

        # Combine, ignoring any failed sources
        raw_papers = []
        for result in [arxiv_papers, ss_papers, cr_papers]:
            if isinstance(result, list):
                raw_papers.extend(result)

        # 2. Clean, deduplicate, rank
        processed = process_papers(raw_papers)

        # 3. RAG: semantic retrieval (ingest then re-rank)
        relevant = retrieve_relevant_papers(body.query, processed, top_k=12)

        # 4. Groq AI synthesis
        intelligence = await generate_intelligence_report(body.query, relevant)

        # 5. Build response
        response = {
            "query": body.query,
            "papers": processed[:body.max_papers],
            "intelligence": intelligence,
            "papers_analyzed": len(relevant),
            "cached": False,
        }

        # Cache the result
        if body.use_cache:
            set_cached("research_query", cache_key_params, response)

        return response

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Research query failed: {str(e)}")


@router.get("/trending")
async def get_trending():
    """Return trending research topics with momentum scores."""
    return {
        "topics": [
            {"name": "Semiconductor Cooling", "momentum": 9.2, "growth": "+34%", "category": "Hardware", "papers_last_month": 142},
            {"name": "Quantum Batteries", "momentum": 8.7, "growth": "+28%", "category": "Energy", "papers_last_month": 89},
            {"name": "AI Chip Architecture", "momentum": 9.5, "growth": "+61%", "category": "AI/Hardware", "papers_last_month": 267},
            {"name": "Fusion Energy Ignition", "momentum": 8.1, "growth": "+19%", "category": "Energy", "papers_last_month": 54},
            {"name": "Neuromorphic Computing", "momentum": 7.8, "growth": "+22%", "category": "Computing", "papers_last_month": 78},
            {"name": "mRNA Therapeutics", "momentum": 8.4, "growth": "+31%", "category": "Biotech", "papers_last_month": 193},
            {"name": "Photonic Computing", "momentum": 7.6, "growth": "+18%", "category": "Hardware", "papers_last_month": 61},
            {"name": "Bio-synthetic Materials", "momentum": 7.3, "growth": "+15%", "category": "Materials", "papers_last_month": 47},
            {"name": "Solid-State Batteries", "momentum": 8.9, "growth": "+44%", "category": "Energy", "papers_last_month": 158},
            {"name": "Protein Structure Design", "momentum": 9.0, "growth": "+52%", "category": "Biotech", "papers_last_month": 211},
        ]
    }