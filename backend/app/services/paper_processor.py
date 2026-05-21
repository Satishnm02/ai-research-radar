from app.utils.text_cleaner import extract_keywords, clean_abstract, clean_title


def deduplicate_papers(papers: list[dict]) -> list[dict]:
    """Remove duplicate papers by title similarity (exact match after normalization)."""
    seen_titles: set[str] = set()
    unique = []
    for p in papers:
        norm_title = p.get("title", "").lower().strip()
        if norm_title and norm_title not in seen_titles:
            seen_titles.add(norm_title)
            unique.append(p)
    return unique


def rank_papers_by_citations(papers: list[dict]) -> list[dict]:
    """Sort papers by citation count descending."""
    return sorted(papers, key=lambda p: p.get("citations", 0), reverse=True)


def enrich_paper(paper: dict) -> dict:
    """Add derived fields to a paper dict."""
    abstract = paper.get("abstract", "")
    paper["keywords"] = paper.get("keywords") or extract_keywords(abstract)
    paper["abstract"] = clean_abstract(abstract)
    paper["title"] = clean_title(paper.get("title", ""))
    return paper


def process_papers(papers: list[dict]) -> list[dict]:
    """Full pipeline: enrich → deduplicate → rank."""
    enriched = [enrich_paper(p) for p in papers]
    unique = deduplicate_papers(enriched)
    ranked = rank_papers_by_citations(unique)
    return ranked