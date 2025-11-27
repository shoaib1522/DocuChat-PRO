import chromadb
from chromadb.config import Settings as ChromaSettings
from backend.config import settings
import os

class VectorStore:
    """ChromaDB Vector Store Manager"""

    def __init__(self):
        # Create data directory if it doesn't exist
        os.makedirs(settings.chroma_db_path, exist_ok=True)

        # Initialize ChromaDB with persistent storage
        self.client = chromadb.PersistentClient(path=settings.chroma_db_path)

        # Get or create collection
        self.collection = self.client.get_or_create_collection(
            name=settings.chroma_collection_name,
            metadata={"hnsw:space": "cosine"}  # Cosine similarity for embeddings
        )

    def add_documents(self, documents: list, ids: list, metadatas: list = None, embeddings: list = None):
        """Add documents with their embeddings to ChromaDB"""
        self.collection.add(
            documents=documents,
            ids=ids,
            metadatas=metadatas or [{"source": "unknown"} for _ in documents],
            embeddings=embeddings
        )

    def search(self, query_embedding: list, n_results: int = None):
        """Search for similar documents"""
        n_results = n_results or settings.top_k_results
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results
        )
        return results

    def get_all_documents(self):
        """Get all documents from the collection"""
        return self.collection.get()

    def delete_document(self, doc_id: str):
        """Delete a document from the collection"""
        self.collection.delete(ids=[doc_id])

    def clear_collection(self):
        """Clear all documents from the collection"""
        # Get all IDs and delete them
        all_docs = self.collection.get()
        if all_docs['ids']:
            self.collection.delete(ids=all_docs['ids'])

# Global instance
vector_store = VectorStore()
