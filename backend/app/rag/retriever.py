from app.rag.vector_store import ingest_papers, semantic_search
from app.utils.text_cleaner import clean_abstract, clean_title


def prepare_and_ingest(papers: list[dict]) -> int:
    """Clean papers and ingest them into the vector store."""
    cleaned = []
    for p in papers:
        cleaned.append({
            **p,
            "title": clean_title(p.get("title", "")),
            "abstract": clean_abstract(p.get("abstract", "")),
        })
    return ingest_papers(cleaned)


def retrieve_relevant_papers(query: str, candidate_papers: list[dict], top_k: int = 10) -> list[dict]:
    """
    Ingest candidates then retrieve the most relevant ones semantically.
    Falls back to returning all candidates if vector search fails.
    """
    try:
        prepare_and_ingest(candidate_papers)
        results = semantic_search(query, n_results=top_k)
        if results:
            return results
    except Exception as e:
        print(f"[RAG] Retrieval error: {e}")
    return candidate_papers[:top_k]