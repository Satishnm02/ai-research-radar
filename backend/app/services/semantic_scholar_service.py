import httpx
import asyncio
from typing import List
from app.utils.text_cleaner import clean_abstract, clean_title

SEMANTIC_SCHOLAR_API = "https://api.semanticscholar.org/graph/v1/paper/search"
FIELDS = "title,abstract,authors,year,citationCount,externalIds,fieldsOfStudy"


async def fetch_semantic_scholar_papers(query: str, max_results: int = 10) -> List[dict]:
    """Fetch papers from the Semantic Scholar API."""
    try:
        params = {"query": query, "limit": max_results, "fields": FIELDS}
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.get(SEMANTIC_SCHOLAR_API, params=params)
            response.raise_for_status()
            data = response.json()

        papers = []
        for p in data.get("data", []):
            abstract = p.get("abstract") or ""
            papers.append({
                "id": p.get("paperId", ""),
                "title": clean_title(p.get("title", "")),
                "abstract": clean_abstract(abstract),
                "authors": [a["name"] for a in p.get("authors", [])[:6]],
                "year": p.get("year") or 2024,
                "source": "semantic_scholar",
                "url": f"https://www.semanticscholar.org/paper/{p.get('paperId', '')}",
                "citations": p.get("citationCount", 0),
                "keywords": p.get("fieldsOfStudy") or [],
            })

        print(f"[SemanticScholar] Fetched {len(papers)} papers for: {query}")
        return papers

    except Exception as e:
        print(f"[SemanticScholar] Error: {e}")
        return []