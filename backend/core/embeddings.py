from langchain_huggingface import HuggingFaceEmbeddings
from backend.config import settings

class EmbeddingService:
    """Handles text embeddings using open-source models (free)"""

    def __init__(self):
        # Using free HuggingFace embeddings - no API key needed
        self.embeddings = HuggingFaceEmbeddings(
            model_name="all-MiniLM-L6-v2",  # Fast, lightweight model
            model_kwargs={"device": "cpu"}  # Use CPU, change to "cuda" if you have GPU
        )

    def embed_text(self, text: str):
        """Embed a single text"""
        return self.embeddings.embed_query(text)

    def embed_documents(self, texts: list):
        """Embed multiple documents"""
        return self.embeddings.embed_documents(texts)

# Global instance
embedding_service = EmbeddingService()
