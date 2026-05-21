from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


# ─── Request Models ───────────────────────────────────────────────────────────

class ResearchQuery(BaseModel):
    query: str = Field(..., min_length=3, max_length=500, description="Research topic or question")
    max_papers: int = Field(default=15, ge=1, le=50)
    sources: List[str] = Field(default=["arxiv", "semantic_scholar"])
    use_cache: bool = True


class AnalysisRequest(BaseModel):
    papers: List[Dict[str, Any]]
    query: str
    analysis_type: str = "full"  # full | contradictions | breakthroughs


class ForecastRequest(BaseModel):
    query: str
    papers: List[Dict[str, Any]]
    horizon_years: int = Field(default=5, ge=1, le=20)


class StartupRequest(BaseModel):
    query: str
    papers: List[Dict[str, Any]]
    count: int = Field(default=5, ge=1, le=10)


# ─── Data Models ──────────────────────────────────────────────────────────────

class Paper(BaseModel):
    id: str
    title: str
    abstract: str
    authors: List[str]
    year: int
    source: str
    url: str
    citations: Optional[int] = 0
    keywords: Optional[List[str]] = []


class Breakthrough(BaseModel):
    title: str
    description: str
    impact_level: str           # HIGH | MEDIUM | LOW
    momentum_score: float       # 0–10
    papers: List[str]
    year: int
    simplified_explanation: str


class Contradiction(BaseModel):
    claim_a: str
    claim_b: str
    paper_a: str
    paper_b: str
    conflict_type: str          # methodology | results | interpretation
    credibility_score: float    # 0–10
    resolution_suggestion: str


class TimelineEvent(BaseModel):
    year: int
    stage: str                  # theory | prototype | optimization | commercialization
    description: str
    milestone: str


class ForecastItem(BaseModel):
    technology: str
    timeline: str
    confidence: float           # 0–1
    disrupted_industries: List[str]
    growth_trajectory: str      # exponential | linear | slow
    market_size_estimate: str
    key_drivers: List[str]


class StartupOpportunity(BaseModel):
    name: str
    tagline: str
    description: str
    market_potential: str
    difficulty: str             # low | medium | high
    scalability: float          # 0–10
    adoption_timeline: str
    investment_attractiveness: float  # 0–10
    target_industries: List[str]
    revenue_model: str
    competitive_moat: str


class IntelligenceScores(BaseModel):
    momentum_score: float
    commercial_potential: float
    innovation_velocity: float
    market_readiness: float
    investment_attractiveness: float
    scalability_score: float


class ResearchTimelineItem(BaseModel):
    year: int
    stage: str
    description: str
    milestone: str


# ─── Response Models ──────────────────────────────────────────────────────────

class IntelligenceReport(BaseModel):
    query: str
    summary: str
    breakthroughs: List[Breakthrough]
    contradictions: List[Contradiction]
    forecasts: List[ForecastItem]
    startups: List[StartupOpportunity]
    timeline: List[ResearchTimelineItem]
    scores: IntelligenceScores
    papers_analyzed: int
    top_researchers: List[str]
    top_institutions: List[str]
    key_themes: List[str]


class ResearchQueryResponse(BaseModel):
    query: str
    papers: List[Paper]
    intelligence: IntelligenceReport
    papers_analyzed: int
    cached: bool = False


class TrendingTopic(BaseModel):
    name: str
    momentum: float
    growth: str
    category: str
    papers_last_month: int


class TrendingResponse(BaseModel):
    topics: List[TrendingTopic]


class HealthResponse(BaseModel):
    status: str
    version: str
    environment: str
    services: Dict[str, str]