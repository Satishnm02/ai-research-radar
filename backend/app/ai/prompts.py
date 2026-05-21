# ─── Master Intelligence Synthesis Prompt ─────────────────────────────────────
SYNTHESIS_PROMPT = """You are an elite AI scientific intelligence analyst at a top-tier innovation intelligence firm.

Query Topic: {query}

Research Papers Analyzed:
{papers}

Your task is to produce a COMPREHENSIVE, STRUCTURED intelligence report.
Return ONLY a valid JSON object — no markdown, no code fences, no preamble.

{{
  "summary": "3-paragraph executive intelligence briefing. Be specific, bold, and forward-looking.",

  "breakthroughs": [
    {{
      "title": "Breakthrough name (concise)",
      "description": "Detailed 2-3 sentence explanation",
      "simplified_explanation": "One sentence a CEO could understand",
      "impact_level": "HIGH",
      "momentum_score": 8.5,
      "papers": ["Paper title 1", "Paper title 2"],
      "year": 2024
    }}
  ],

  "contradictions": [
    {{
      "claim_a": "First research claim",
      "claim_b": "Opposing research claim",
      "paper_a": "Source paper for claim A",
      "paper_b": "Source paper for claim B",
      "conflict_type": "results",
      "credibility_score": 6.5,
      "resolution_suggestion": "How to resolve this contradiction"
    }}
  ],

  "forecasts": [
    {{
      "technology": "Technology name",
      "timeline": "2026-2029",
      "confidence": 0.82,
      "disrupted_industries": ["Industry 1", "Industry 2"],
      "growth_trajectory": "exponential",
      "market_size_estimate": "$12B by 2030",
      "key_drivers": ["Driver 1", "Driver 2"]
    }}
  ],

  "startups": [
    {{
      "name": "Startup Concept Name",
      "tagline": "One-line pitch",
      "description": "2-3 sentence description of what this startup does",
      "market_potential": "$8B market by 2029",
      "difficulty": "medium",
      "scalability": 8.5,
      "adoption_timeline": "2-3 years",
      "investment_attractiveness": 9.0,
      "target_industries": ["Industry 1", "Industry 2"],
      "revenue_model": "SaaS / Hardware / Licensing",
      "competitive_moat": "Key defensible advantage"
    }}
  ],

  "timeline": [
    {{"year": 2019, "stage": "theory", "description": "Initial theoretical framework proposed", "milestone": "First peer-reviewed paper"}},
    {{"year": 2021, "stage": "prototype", "description": "Lab demonstrations achieved", "milestone": "Working prototype"}},
    {{"year": 2023, "stage": "optimization", "description": "Performance optimization phase", "milestone": "Efficiency milestone"}},
    {{"year": 2025, "stage": "commercialization", "description": "First commercial deployments", "milestone": "Market entry"}}
  ],

  "scores": {{
    "momentum_score": 8.5,
    "commercial_potential": 9.0,
    "innovation_velocity": 8.0,
    "market_readiness": 7.5,
    "investment_attractiveness": 8.8,
    "scalability_score": 8.2
  }},

  "top_researchers": ["Researcher Name 1", "Researcher Name 2", "Researcher Name 3"],
  "top_institutions": ["MIT", "Stanford", "ETH Zurich"],
  "key_themes": ["Theme 1", "Theme 2", "Theme 3", "Theme 4"]
}}

Rules:
- Return ONLY the JSON object, nothing else
- All scores are 0.0 to 10.0
- confidence is 0.0 to 1.0
- Provide AT LEAST 3 breakthroughs, 2 contradictions, 3 forecasts, 3 startup opportunities
- Be specific, data-driven, and commercially insightful
- impact_level must be exactly HIGH, MEDIUM, or LOW
- growth_trajectory must be exactly exponential, linear, or slow
- difficulty must be exactly low, medium, or high
"""


# ─── Contradiction Analysis Prompt ────────────────────────────────────────────
CONTRADICTION_PROMPT = """You are a scientific peer-review expert.

Analyze these research papers on: {query}

Papers:
{papers}

Identify ALL contradictions, conflicting claims, and disputed findings.
Return ONLY a valid JSON array:

[
  {{
    "claim_a": "First specific claim",
    "claim_b": "Contradicting specific claim",
    "paper_a": "Source paper title",
    "paper_b": "Opposing paper title",
    "conflict_type": "methodology|results|interpretation",
    "credibility_score": 7.5,
    "resolution_suggestion": "How this could be resolved"
  }}
]

Return ONLY the JSON array, no other text."""


# ─── Forecast Prompt ──────────────────────────────────────────────────────────
FORECAST_PROMPT = """You are a futuristic technology forecasting expert.

Research topic: {query}
Forecast horizon: {horizon_years} years

Based on these papers:
{papers}

Generate technology forecasts. Return ONLY valid JSON array:

[
  {{
    "technology": "Technology name",
    "timeline": "2026-2030",
    "confidence": 0.78,
    "disrupted_industries": ["Industry A", "Industry B"],
    "growth_trajectory": "exponential|linear|slow",
    "market_size_estimate": "$XB by 20XX",
    "key_drivers": ["Driver 1", "Driver 2", "Driver 3"]
  }}
]

Provide 5 distinct technology forecasts. Return ONLY the JSON array."""


# ─── Startup Opportunity Prompt ───────────────────────────────────────────────
STARTUP_PROMPT = """You are a deep-tech venture capital analyst and serial entrepreneur.

Research topic: {query}

Based on these papers:
{papers}

Generate {count} SPECIFIC startup opportunities. Return ONLY valid JSON array:

[
  {{
    "name": "Startup Name",
    "tagline": "One-line pitch",
    "description": "2-3 sentences on what this startup does and why now",
    "market_potential": "$XB market by 20XX",
    "difficulty": "low|medium|high",
    "scalability": 8.5,
    "adoption_timeline": "2-3 years",
    "investment_attractiveness": 9.0,
    "target_industries": ["Industry 1", "Industry 2"],
    "revenue_model": "Business model",
    "competitive_moat": "Defensible advantage"
  }}
]

Return ONLY the JSON array, no other text."""