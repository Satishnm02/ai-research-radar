from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # API Keys
    GROQ_API_KEY: str

    # App Config
    FRONTEND_URL: str = "http://localhost:3000"
    ENVIRONMENT: str = "development"
    APP_VERSION: str = "1.0.0"

    # ChromaDB
    CHROMA_PERSIST_DIR: str = "./chroma_db"
    CHROMA_COLLECTION_NAME: str = "research_papers"

    # Groq Models
    MODEL_PRIMARY: str = "llama-3.3-70b-versatile"
    MODEL_REASONING: str = "deepseek-r1-distill-llama-70b"
    MODEL_FAST: str = "mixtral-8x7b-32768"

    # Embedding Model
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"

    # Research Sources
    MAX_PAPERS_PER_SOURCE: int = 10
    MAX_TOTAL_PAPERS: int = 30

    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 20

    # Cache TTL (seconds)
    CACHE_TTL: int = 3600

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()