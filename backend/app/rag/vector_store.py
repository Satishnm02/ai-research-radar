"""
Pure Python in-memory vector store using numpy cosine similarity.
No compilation required. Drop-in replacement for ChromaDB.
"""
import json
import os
import numpy as np
from app.rag.embeddings import embed_texts, embed_query
from app.core.config import settings

# In-memory store
_store: dict = {
    "ids": [],
    "embeddings": [],
    "documents": [],
    "metadatas": [],
}

_PERSIST_FILE = os.path.join(settings.CHROMA_PERSIST_DIR, "vector_store.json")


def _save_to_disk():
    """Persist store to JSON file."""
    os.makedirs(settings.CHROMA_PERSIST_DIR, exist_ok=True)
    data = {
        "ids": _store["ids"],
        "documents": _store["documents"],
        "metadatas": _store["metadatas"],
        "embeddings": [e.tolist() if hasattr(e, "tolist") else e for e in _store["embeddings"]],
    }
    with open(_PERSIST_FILE, "w") as f:
        json.dump(data, f)


def _load_from_disk():
    """Load persisted store from disk."""
    global _store
    if os.path.exists(_PERSIST_FILE):
        try:
            with open(_PERSIST_FILE) as f:
                data = json.load(f)
            _store["ids"] = data.get("ids", [])
            _store["documents"] = data.get("documents", [])
            _store["metadatas"] = data.get("metadatas", [])
            _store["embeddings"] = [np.array(e) for e in data.get("embeddings", [])]
            print(f"[VectorStore] Loaded {len(_store['ids'])} papers from disk.")
        except Exception as e:
            print(f"[VectorStore] Could not load from disk: {e}")


# Load on startup
_load_from_disk()


def _cosine_similarity(query_vec: np.ndarray, matrix: np.ndarray) -> np.ndarray:
    """Compute cosine similarity between query vector and matrix rows."""
    query_norm = query_vec / (np.linalg.norm(query_vec) + 1e-10)
    matrix_norms = matrix / (np.linalg.norm(matrix, axis=1, keepdims=True) + 1e-10)
    return matrix_norms @ query_norm


def ingest_papers(papers: list[dict]) -> int:
    """Embed and store papers. Returns count of newly added papers."""
    new_papers = [p for p in papers if str(p.get("id", "")) not in _store["ids"]]
    if not new_papers:
        return 0

    texts = [
        f"{p.get('title', '')} {p.get('abstract', '')}"
        for p in new_papers
    ]

    try:
        embeddings = embed_texts(texts)
    except Exception as e:
        print(f"[VectorStore] Embedding error: {e}")
        return 0

    for i, paper in enumerate(new_papers):
        _store["ids"].append(str(paper.get("id", f"paper_{len(_store['ids'])}")))
        _store["embeddings"].append(np.array(embeddings[i]))
        _store["documents"].append(texts[i])
        _store["metadatas"].append({
            "title": str(paper.get("title", ""))[:500],
            "year": int(paper.get("year", 2024)),
            "source": str(paper.get("source", "unknown")),
            "url": str(paper.get("url", ""))[:500],
            "authors": ", ".join(paper.get("authors", [])[:5]),
        })

    _save_to_disk()
    print(f"[VectorStore] Ingested {len(new_papers)} new papers. Total: {len(_store['ids'])}")
    return len(new_papers)


def semantic_search(query: str, n_results: int = 10) -> list[dict]:
    """Search for semantically similar papers using cosine similarity."""
    if not _store["ids"]:
        return []

    try:
        query_vec = np.array(embed_query(query))
        matrix = np.stack(_store["embeddings"])
        scores = _cosine_similarity(query_vec, matrix)

        top_indices = np.argsort(scores)[::-1][:n_results]

        results = []
        for idx in top_indices:
            meta = _store["metadatas"][idx]
            results.append({
                "title": meta.get("title", ""),
                "abstract": _store["documents"][idx],
                "year": meta.get("year", 2024),
                "source": meta.get("source", ""),
                "url": meta.get("url", ""),
                "authors": meta.get("authors", "").split(", "),
                "similarity_score": float(scores[idx]),
            })
        return results
    except Exception as e:
        print(f"[VectorStore] Search error: {e}")
        return []


def get_collection_stats() -> dict:
    """Return store statistics."""
    return {
        "total_papers": len(_store["ids"]),
        "collection": "in_memory_numpy_store",
    }