import arxiv
import asyncio
from typing import List
from app.utils.text_cleaner import clean_abstract, clean_title


async def fetch_arxiv_papers(query: str, max_results: int = 10) -> List[dict]:
    """Fetch papers from the arXiv API."""
    try:
        def _fetch():
            client = arxiv.Client(num_retries=2, delay_seconds=1.0)
            search = arxiv.Search(
                query=query,
                max_results=max_results,
                sort_by=arxiv.SortCriterion.Relevance,
            )
            results = []
            for r in client.results(search):
                results.append({
                    "id": r.entry_id,
                    "title": clean_title(r.title),
                    "abstract": clean_abstract(r.summary),
                    "authors": [a.name for a in r.authors[:6]],
                    "year": r.published.year,
                    "source": "arxiv",
                    "url": r.entry_id,
                    "citations": 0,
                    "keywords": [str(cat) for cat in r.categories[:5]],
                })
            return results

        papers = await asyncio.to_thread(_fetch)
        print(f"[arXiv] Fetched {len(papers)} papers for: {query}")
        return papers

    except Exception as e:
        print(f"[arXiv] Error: {e}")
        return []