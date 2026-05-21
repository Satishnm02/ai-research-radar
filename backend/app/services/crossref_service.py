import httpx
from typing import List
from app.utils.text_cleaner import clean_abstract, clean_title

CROSSREF_API = "https://api.crossref.org/works"


async def fetch_crossref_papers(query: str, max_results: int = 5) -> List[dict]:
    """Fetch papers from the CrossRef API."""
    try:
        params = {
            "query": query,
            "rows": max_results,
            "select": "DOI,title,abstract,author,published,is-referenced-by-count",
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(CROSSREF_API, params=params)
            response.raise_for_status()
            data = response.json()

        papers = []
        for item in data.get("message", {}).get("items", []):
            title_list = item.get("title", [])
            title = clean_title(title_list[0] if title_list else "")
            if not title:
                continue
            abstract = clean_abstract(item.get("abstract", ""))
            authors = []
            for a in item.get("author", [])[:6]:
                given = a.get("given", "")
                family = a.get("family", "")
                name = f"{given} {family}".strip()
                if name:
                    authors.append(name)

            pub = item.get("published", {})
            date_parts = pub.get("date-parts", [[2024]])
            year = date_parts[0][0] if date_parts and date_parts[0] else 2024

            doi = item.get("DOI", "")
            papers.append({
                "id": doi,
                "title": title,
                "abstract": abstract,
                "authors": authors,
                "year": year,
                "source": "crossref",
                "url": f"https://doi.org/{doi}",
                "citations": item.get("is-referenced-by-count", 0),
                "keywords": [],
            })

        print(f"[CrossRef] Fetched {len(papers)} papers for: {query}")
        return papers

    except Exception as e:
        print(f"[CrossRef] Error: {e}")
        return []