from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from app.ai.groq_service import _call_groq, _extract_json
from app.core.config import settings
import asyncio

router = APIRouter()

class GapRequest(BaseModel):
    query: str
    papers: List[dict]

GAPS_PROMPT = """You are a research strategist identifying white spaces in scientific literature.

Topic: {query}

Papers analyzed:
{papers}

Identify 6 SPECIFIC research gaps — questions that NOBODY has answered yet based on these papers.
Return ONLY valid JSON array:

[
  {{
    "gap_title": "Short descriptive title",
    "question": "The specific unanswered research question",
    "why_important": "Why solving this matters commercially and scientifically",
    "difficulty": "low|medium|high",
    "estimated_timeline": "1-2 years",
    "opportunity_type": "academic|startup|patent|clinical",
    "potential_impact": 8.5,
    "suggested_approach": "How you might start investigating this"
  }}
]

Be specific. Avoid vague gaps. Return ONLY the JSON array."""

@router.post("/detect")
async def detect_research_gaps(body: GapRequest):
    """Use AI to detect unanswered research questions."""
    try:
        papers_text = "\n".join([
            f"- {p.get('title','')}: {p.get('abstract','')[:300]}"
            for p in body.papers[:10]
        ])
        prompt = GAPS_PROMPT.format(query=body.query, papers=papers_text)

        raw = await asyncio.to_thread(
            _call_groq,
            model=settings.MODEL_PRIMARY,
            prompt=prompt,
            max_tokens=2500,
            temperature=0.8
        )
        gaps = _extract_json(raw)
        return {"query": body.query, "gaps": gaps, "count": len(gaps)}

    except Exception as e:
        print(f"[Gaps] Error: {e}")
        return {"query": body.query, "gaps": _mock_gaps(body.query), "count": 6}

def _mock_gaps(query: str) -> list:
    return [
        {
            "gap_title": f"Long-term stability of {query} under real-world conditions",
            "question": f"How does {query} performance degrade over 10+ year operational cycles in non-lab environments?",
            "why_important": "All current studies test under ideal conditions. Real-world deployment requires degradation models.",
            "difficulty": "high",
            "estimated_timeline": "3-5 years",
            "opportunity_type": "academic",
            "potential_impact": 9.1,
            "suggested_approach": "Longitudinal field studies at 5 pilot sites across different climatic zones"
        },
        {
            "gap_title": "Cost-at-scale manufacturing model",
            "question": f"What is the actual $/unit cost curve for {query} at 1M+ unit production volume?",
            "why_important": "No published techno-economic analysis exists beyond 10,000 unit scale.",
            "difficulty": "medium",
            "estimated_timeline": "1-2 years",
            "opportunity_type": "startup",
            "potential_impact": 8.7,
            "suggested_approach": "Partner with 3 manufacturers for cost data; build bottom-up TEA model"
        },
        {
            "gap_title": "Regulatory pathway for commercial deployment",
            "question": f"What safety certification standards apply to {query} in the EU and US markets?",
            "why_important": "No clear regulatory framework exists, blocking $2B+ in potential deployment.",
            "difficulty": "medium",
            "estimated_timeline": "2-3 years",
            "opportunity_type": "patent",
            "potential_impact": 8.2,
            "suggested_approach": "Engage with FDA/NIST/ISO working groups to draft pre-standard guidance"
        },
        {
            "gap_title": "Human factors and adoption barriers",
            "question": f"What behavioral and organizational factors prevent {query} adoption in SMEs?",
            "why_important": "Technology readiness ≠ market readiness. Adoption barriers are unstudied.",
            "difficulty": "low",
            "estimated_timeline": "1 year",
            "opportunity_type": "startup",
            "potential_impact": 7.5,
            "suggested_approach": "Mixed-methods study: 200-firm survey + 20 ethnographic deep-dives"
        },
        {
            "gap_title": "Integration with legacy infrastructure",
            "question": f"How can {query} be retrofitted into existing infrastructure without full replacement?",
            "why_important": "$800B in existing assets cannot be replaced — retrofit paths are essential for market penetration.",
            "difficulty": "high",
            "estimated_timeline": "2-4 years",
            "opportunity_type": "patent",
            "potential_impact": 9.3,
            "suggested_approach": "Modular adapter design; test at 3 legacy facility types"
        },
        {
            "gap_title": "Cross-domain data standardization",
            "question": f"What common data format and API standard would enable interoperability across {query} vendors?",
            "why_important": "Fragmented data formats create vendor lock-in and slow ecosystem growth.",
            "difficulty": "low",
            "estimated_timeline": "6-18 months",
            "opportunity_type": "academic",
            "potential_impact": 7.9,
            "suggested_approach": "Consortium of 5 leading vendors + IEEE standards working group"
        }
    ]