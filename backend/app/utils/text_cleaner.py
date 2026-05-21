import re
import unicodedata


def clean_abstract(text: str) -> str:
    """Normalize and clean paper abstract text."""
    if not text:
        return ""
    # Normalize unicode
    text = unicodedata.normalize("NFKD", text)
    # Remove LaTeX commands
    text = re.sub(r"\$[^$]+\$", "", text)
    text = re.sub(r"\\[a-zA-Z]+\{[^}]*\}", "", text)
    text = re.sub(r"\\[a-zA-Z]+", "", text)
    # Remove excessive whitespace
    text = re.sub(r"\s+", " ", text).strip()
    # Truncate
    return text[:2000]


def clean_title(text: str) -> str:
    """Clean paper title."""
    if not text:
        return "Untitled"
    text = unicodedata.normalize("NFKD", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:300]


def extract_keywords(text: str) -> list[str]:
    """Very simple keyword extractor from abstract."""
    stop_words = {
        "the", "a", "an", "and", "or", "but", "in", "on", "at", "to",
        "for", "of", "with", "by", "from", "is", "are", "was", "were",
        "be", "been", "being", "have", "has", "had", "do", "does", "did",
        "will", "would", "could", "should", "may", "might", "this", "that",
        "these", "those", "we", "our", "their", "its", "it", "as", "which",
        "can", "also", "using", "show", "results", "paper", "study",
    }
    words = re.findall(r"\b[a-zA-Z]{4,}\b", text.lower())
    freq: dict[str, int] = {}
    for w in words:
        if w not in stop_words:
            freq[w] = freq.get(w, 0) + 1
    sorted_words = sorted(freq, key=lambda x: freq[x], reverse=True)
    return sorted_words[:10]


def truncate_for_prompt(text: str, max_chars: int = 800) -> str:
    """Truncate text to fit inside a prompt safely."""
    if len(text) <= max_chars:
        return text
    return text[:max_chars] + "..."