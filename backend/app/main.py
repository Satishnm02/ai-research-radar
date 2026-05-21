from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.utils.rate_limiter import limiter
from app.api.routes import research, analysis, forecast, startup
from app.api.routes import citations, gaps, compare, authors, trends   # ← ADDED
from app.rag.vector_store import get_collection_stats

# ─── App Factory ──────────────────────────────────────────────────────────────

app = FastAPI(
    title="Research Radar AI",
    description="Mission Control for Global Innovation — AI Scientific Intelligence Engine",
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────

app.include_router(research.router,  prefix="/api/research",  tags=["Research"])
app.include_router(analysis.router,  prefix="/api/analysis",  tags=["Analysis"])
app.include_router(forecast.router,  prefix="/api/forecast",  tags=["Forecast"])
app.include_router(startup.router,   prefix="/api/startup",   tags=["Startup"])
app.include_router(citations.router, prefix="/api/citations", tags=["Citations"])
app.include_router(gaps.router,      prefix="/api/gaps",      tags=["Gaps"])
app.include_router(compare.router,   prefix="/api/compare",   tags=["Compare"])
app.include_router(authors.router,   prefix="/api/authors",   tags=["Authors"])
app.include_router(trends.router,    prefix="/api/trends",    tags=["Trends"])

# ─── Root Endpoints ───────────────────────────────────────────────────────────

@app.get("/", tags=["Root"])
async def root():
    return {
        "system": "Research Radar AI",
        "tagline": "Mission Control for Global Innovation",
        "version": settings.APP_VERSION,
        "status": "operational",
        "docs": "/docs",
    }


@app.get("/health", tags=["Root"])
async def health():
    vector_stats = get_collection_stats()
    return {
        "status": "operational",
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "services": {
            "groq": "connected",
            "chromadb": "connected",
            "arxiv": "connected",
            "semantic_scholar": "connected",
            "crossref": "connected",
            "pubmed": "connected",
        },
        "vector_store": vector_stats,
    }


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
    )