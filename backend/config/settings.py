from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # API Settings
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    debug: bool = True

    # API Keys
    groq_api_key: str
    openai_api_key: Optional[str] = None
    langsmith_api_key: str
    langsmith_tracing: bool = True
    langsmith_project: str = "docuchat-pro"

    # ChromaDB Settings
    chroma_db_path: str = "./data/chroma"
    chroma_collection_name: str = "documents"

    # RAG Settings
    chunk_size: int = 1000
    chunk_overlap: int = 200
    top_k_results: int = 5

    # Model Settings
    groq_model: str = "llama-3.3-70b-versatile"  # Latest Groq model (as of 2024)
    embedding_model: str = "nomic-embed-text"  # Free open-source embedding model

    class Config:
        env_file = ".env"
        case_sensitive = False

settings = Settings()
