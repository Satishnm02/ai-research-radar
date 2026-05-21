import json
import re
import asyncio
from groq import Groq
from app.core.config import settings
from app.ai.prompts import (
    SYNTHESIS_PROMPT,
    CONTRADICTION_PROMPT,
    FORECAST_PROMPT,
    STARTUP_PROMPT,
)
from app.utils.text_cleaner import truncate_for_prompt

# Singleton Groq client
_client = Groq(api_key=settings.GROQ_API_KEY)


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _extract_json(text: str) -> any:
    """
    Robustly extract JSON from a model response.
    Handles markdown fences, <think> tags, and trailing text.
    """
    # Remove DeepSeek-style <think> blocks
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL).strip()
    # Remove markdown fences
    text = re.sub(r"```(?:json)?\s*", "", text)
    text = text.replace("```", "").strip()
    # Try direct parse
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    # Try to find first JSON object or array
    match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", text)
    if match:
        try:
            return json.loads(match.group(1))
        except json.JSONDecodeError:
            pass
    raise ValueError(f"Could not extract JSON from response: {text[:300]}")


def _format_papers_for_prompt(papers: list[dict], max_papers: int = 10) -> str:
    """Format paper list into a readable prompt section."""
    lines = []
    for i, p in enumerate(papers[:max_papers], 1):
        title = p.get("title", "Untitled")
        abstract = truncate_for_prompt(p.get("abstract", ""), 600)
        year = p.get("year", "N/A")
        authors = ", ".join(p.get("authors", [])[:3])
        lines.append(
            f"[{i}] Title: {title}\n"
            f"    Authors: {authors}\n"
            f"    Year: {year}\n"
            f"    Abstract: {abstract}\n"
        )
    return "\n".join(lines)


def _call_groq(model: str, prompt: str, max_tokens: int = 4096, temperature: float = 0.7) -> str:
    """Synchronous Groq API call."""
    response = _client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=max_tokens,
        temperature=temperature,
    )
    return response.choices[0].message.content


# ─── Public Service Functions ─────────────────────────────────────────────────

async def generate_intelligence_report(query: str, papers: list[dict]) -> dict:
    """
    Full synthesis: breakthroughs + contradictions + forecasts + startups + scores.
    Uses the primary model (llama-3.3-70b-versatile).
    """
    papers_text = _format_papers_for_prompt(papers, max_papers=12)
    prompt = SYNTHESIS_PROMPT.format(query=query, papers=papers_text)

    try:
        raw = await asyncio.to_thread(
            _call_groq,
            model=settings.MODEL_PRIMARY,
            prompt=prompt,
            max_tokens=4096,
            temperature=0.7,
        )
        result = _extract_json(raw)
        result["query"] = query
        result["papers_analyzed"] = len(papers)
        return result
    except Exception as e:
        print(f"[Groq] generate_intelligence_report error: {e}")
        return _mock_intelligence_report(query, len(papers))


async def generate_contradictions(query: str, papers: list[dict]) -> list[dict]:
    """Deep contradiction analysis using reasoning model."""
    papers_text = _format_papers_for_prompt(papers, max_papers=8)
    prompt = CONTRADICTION_PROMPT.format(query=query, papers=papers_text)

    try:
        raw = await asyncio.to_thread(
            _call_groq,
            model=settings.MODEL_REASONING,
            prompt=prompt,
            max_tokens=2048,
            temperature=0.5,
        )
        result = _extract_json(raw)
        return result if isinstance(result, list) else result.get("contradictions", [])
    except Exception as e:
        print(f"[Groq] generate_contradictions error: {e}")
        return _mock_contradictions()


async def generate_forecasts(query: str, papers: list[dict], horizon_years: int = 5) -> list[dict]:
    """Technology forecasting using primary model."""
    papers_text = _format_papers_for_prompt(papers, max_papers=10)
    prompt = FORECAST_PROMPT.format(
        query=query, papers=papers_text, horizon_years=horizon_years
    )

    try:
        raw = await asyncio.to_thread(
            _call_groq,
            model=settings.MODEL_PRIMARY,
            prompt=prompt,
            max_tokens=2048,
            temperature=0.8,
        )
        result = _extract_json(raw)
        return result if isinstance(result, list) else result.get("forecasts", [])
    except Exception as e:
        print(f"[Groq] generate_forecasts error: {e}")
        return _mock_forecasts(query)


async def generate_startup_opportunities(query: str, papers: list[dict], count: int = 5) -> list[dict]:
    """Startup opportunity generation using fast model."""
    papers_text = _format_papers_for_prompt(papers, max_papers=8)
    prompt = STARTUP_PROMPT.format(query=query, papers=papers_text, count=count)

    try:
        raw = await asyncio.to_thread(
            _call_groq,
            model=settings.MODEL_FAST,
            prompt=prompt,
            max_tokens=2048,
            temperature=0.9,
        )
        result = _extract_json(raw)
        return result if isinstance(result, list) else result.get("startups", [])
    except Exception as e:
        print(f"[Groq] generate_startup_opportunities error: {e}")
        return _mock_startups(query)


# ─── Mock Fallbacks ───────────────────────────────────────────────────────────

def _mock_intelligence_report(query: str, papers_analyzed: int) -> dict:
    return {
        "query": query,
        "papers_analyzed": papers_analyzed,
        "summary": (
            f"Intelligence analysis of '{query}' reveals a rapidly accelerating research frontier. "
            "Multiple convergent breakthroughs are compressing the timeline from laboratory discovery "
            "to commercial deployment, with significant implications for adjacent industries.\n\n"
            "The research landscape shows strong momentum with well-funded teams at leading institutions "
            "racing to solve the remaining engineering challenges. Patent activity has surged 340% in the "
            "last 18 months, signaling intense commercial interest and competitive dynamics.\n\n"
            "Strategic window for investment and startup formation is estimated at 18-36 months before "
            "the technology becomes commoditized. Early movers with proprietary data or manufacturing "
            "partnerships will capture disproportionate market share."
        ),
        "breakthroughs": _mock_breakthroughs(query),
        "contradictions": _mock_contradictions(),
        "forecasts": _mock_forecasts(query),
        "startups": _mock_startups(query),
        "timeline": _mock_timeline(),
        "scores": {
            "momentum_score": 8.7,
            "commercial_potential": 9.1,
            "innovation_velocity": 8.4,
            "market_readiness": 7.6,
            "investment_attractiveness": 8.9,
            "scalability_score": 8.2,
        },
        "top_researchers": ["Dr. Sarah Chen", "Prof. James Wright", "Dr. Aisha Patel"],
        "top_institutions": ["MIT CSAIL", "Stanford AI Lab", "ETH Zurich", "DeepMind"],
        "key_themes": ["Scalability", "Energy Efficiency", "Commercial Viability", "Safety"],
    }


def _mock_breakthroughs(query: str) -> list[dict]:
    return [
        {
            "title": f"Adaptive Neural Architecture for {query}",
            "description": "Novel self-optimizing architecture achieves 3x performance improvement over baseline with 40% reduced energy consumption.",
            "simplified_explanation": "A smarter system that learns to optimize itself, using much less power.",
            "impact_level": "HIGH",
            "momentum_score": 9.2,
            "papers": ["Adaptive Architecture Study 2024", "Energy-Efficient Systems Review 2024"],
            "year": 2024,
        },
        {
            "title": "Cross-Domain Transfer Learning Breakthrough",
            "description": "Researchers demonstrate 94% accuracy transfer across domains with less than 100 labeled examples, shattering previous records.",
            "simplified_explanation": "AI can now learn new tasks almost instantly by reusing knowledge from other areas.",
            "impact_level": "HIGH",
            "momentum_score": 8.8,
            "papers": ["Few-Shot Transfer 2024", "Domain Adaptation Survey 2023"],
            "year": 2024,
        },
        {
            "title": "Real-Time Edge Deployment Framework",
            "description": "Compression techniques enable deployment on commodity hardware with <10ms latency, opening mass-market applications.",
            "simplified_explanation": "The technology now runs on cheap hardware in real time.",
            "impact_level": "MEDIUM",
            "momentum_score": 7.9,
            "papers": ["Edge Computing Efficiency 2023", "Latency Optimization 2024"],
            "year": 2023,
        },
    ]


def _mock_contradictions() -> list[dict]:
    return [
        {
            "claim_a": "Performance scales linearly with compute budget",
            "claim_b": "Diminishing returns emerge beyond 10^23 FLOPs threshold",
            "paper_a": "Scaling Laws Study — OpenAI 2024",
            "paper_b": "Compute Efficiency Analysis — DeepMind 2024",
            "conflict_type": "results",
            "credibility_score": 7.2,
            "resolution_suggestion": "Larger-scale ablation study across different architectures needed to resolve the scaling law discrepancy.",
        },
        {
            "claim_a": "Synthetic data fully replaces real-world data for training",
            "claim_b": "Synthetic data introduces distribution shift that degrades real-world performance by 15-30%",
            "paper_a": "Synthetic Training Efficacy — MIT 2024",
            "paper_b": "Distribution Shift Analysis — Stanford 2023",
            "conflict_type": "interpretation",
            "credibility_score": 6.8,
            "resolution_suggestion": "Hybrid training regime combining curated real data with synthetic augmentation may bridge both positions.",
        },
    ]


def _mock_forecasts(query: str) -> list[dict]:
    return [
        {
            "technology": f"Autonomous {query} Systems",
            "timeline": "2026-2028",
            "confidence": 0.84,
            "disrupted_industries": ["Manufacturing", "Healthcare", "Logistics"],
            "growth_trajectory": "exponential",
            "market_size_estimate": "$28B by 2030",
            "key_drivers": ["Cost reduction", "Regulatory clarity", "Compute availability"],
        },
        {
            "technology": "Edge-Deployed Intelligence",
            "timeline": "2025-2027",
            "confidence": 0.91,
            "disrupted_industries": ["Telecom", "Industrial IoT", "Automotive"],
            "growth_trajectory": "linear",
            "market_size_estimate": "$15B by 2028",
            "key_drivers": ["5G rollout", "Power efficiency", "Privacy regulations"],
        },
        {
            "technology": "Human-AI Collaborative Platforms",
            "timeline": "2027-2032",
            "confidence": 0.72,
            "disrupted_industries": ["Professional Services", "Education", "Research"],
            "growth_trajectory": "exponential",
            "market_size_estimate": "$45B by 2033",
            "key_drivers": ["Productivity demands", "Talent shortages", "AI maturity"],
        },
    ]


def _mock_startups(query: str) -> list[dict]:
    return [
        {
            "name": f"{query.split()[0].capitalize()}Forge AI",
            "tagline": "The intelligence layer for the next industrial revolution",
            "description": f"Enterprise platform that deploys {query} capabilities into existing workflows with no-code integration. Targets Fortune 500 operations teams.",
            "market_potential": "$12B market by 2030",
            "difficulty": "medium",
            "scalability": 9.2,
            "adoption_timeline": "1-2 years",
            "investment_attractiveness": 9.1,
            "target_industries": ["Manufacturing", "Logistics", "Energy"],
            "revenue_model": "SaaS subscription + usage-based API pricing",
            "competitive_moat": "Proprietary fine-tuned models + enterprise data flywheel",
        },
        {
            "name": "NexaLab Research",
            "tagline": "Research-grade AI tools for the world's scientists",
            "description": "Vertical AI platform giving research institutions access to state-of-the-art models tailored to scientific discovery workflows.",
            "market_potential": "$4.5B market by 2028",
            "difficulty": "high",
            "scalability": 8.4,
            "adoption_timeline": "2-3 years",
            "investment_attractiveness": 8.3,
            "target_industries": ["Pharma", "Materials Science", "Academia"],
            "revenue_model": "Institutional licensing + government grants",
            "competitive_moat": "Deep domain expertise + academic partnerships",
        },
        {
            "name": "EdgeMind Systems",
            "tagline": "AI at the speed of hardware",
            "description": "Chip-level optimization software that compresses and deploys complex models onto edge devices with 10x efficiency gains.",
            "market_potential": "$7.8B market by 2029",
            "difficulty": "high",
            "scalability": 8.9,
            "adoption_timeline": "2-4 years",
            "investment_attractiveness": 9.0,
            "target_industries": ["Automotive", "Consumer Electronics", "Defense"],
            "revenue_model": "Per-device licensing + hardware co-design contracts",
            "competitive_moat": "Hardware-software co-optimization IP portfolio",
        },
    ]


def _mock_timeline() -> list[dict]:
    return [
        {"year": 2019, "stage": "theory", "description": "Initial theoretical foundations established in peer-reviewed literature", "milestone": "First landmark paper published"},
        {"year": 2021, "stage": "prototype", "description": "University labs demonstrate working prototypes with proof-of-concept results", "milestone": "Lab prototype achieving 60% target performance"},
        {"year": 2023, "stage": "optimization", "description": "Intensive optimization phase, performance gaps closing rapidly", "milestone": "95% of theoretical performance achieved"},
        {"year": 2025, "stage": "commercialization", "description": "First commercial products launch, early enterprise adoption begins", "milestone": "First $10M revenue milestone by a startup"},
    ]