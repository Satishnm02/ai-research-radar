import httpx
import xml.etree.ElementTree as ET
from typing import List
from app.utils.text_cleaner import clean_abstract, clean_title

PUBMED_SEARCH = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
PUBMED_FETCH = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"


async def fetch_pubmed_papers(query: str, max_results: int = 5) -> List[dict]:
    """Fetch papers from PubMed via E-utilities."""
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            # Step 1: Search for IDs
            search_params = {
                "db": "pubmed", "term": query,
                "retmax": max_results, "retmode": "json",
            }
            search_resp = await client.get(PUBMED_SEARCH, params=search_params)
            search_resp.raise_for_status()
            ids = search_resp.json().get("esearchresult", {}).get("idlist", [])
            if not ids:
                return []

            # Step 2: Fetch details
            fetch_params = {
                "db": "pubmed", "id": ",".join(ids),
                "retmode": "xml", "rettype": "abstract",
            }
            fetch_resp = await client.get(PUBMED_FETCH, params=fetch_params)
            fetch_resp.raise_for_status()

        root = ET.fromstring(fetch_resp.text)
        papers = []

        for article in root.findall(".//PubmedArticle"):
            # Title
            title_el = article.find(".//ArticleTitle")
            title = clean_title(title_el.text or "") if title_el is not None else ""
            if not title:
                continue
            # Abstract
            abstract_parts = article.findall(".//AbstractText")
            abstract = " ".join(p.text or "" for p in abstract_parts)
            abstract = clean_abstract(abstract)
            # Authors
            authors = []
            for author in article.findall(".//Author")[:6]:
                last = author.findtext("LastName", "")
                fore = author.findtext("ForeName", "")
                name = f"{fore} {last}".strip()
                if name:
                    authors.append(name)
            # Year
            year_el = article.find(".//PubDate/Year")
            year = int(year_el.text) if year_el is not None and year_el.text else 2024
            # PMID
            pmid_el = article.find(".//PMID")
            pmid = pmid_el.text if pmid_el is not None else ""

            papers.append({
                "id": f"pmid_{pmid}",
                "title": title,
                "abstract": abstract,
                "authors": authors,
                "year": year,
                "source": "pubmed",
                "url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
                "citations": 0,
                "keywords": [],
            })

        print(f"[PubMed] Fetched {len(papers)} papers for: {query}")
        return papers

    except Exception as e:
        print(f"[PubMed] Error: {e}")
        return []