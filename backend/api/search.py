from fastapi import APIRouter, HTTPException
from backend.models import SearchQuery, SearchResult
from backend.core import embedding_service, vector_store
import time

router = APIRouter(prefix="/api/search", tags=["search"])

@router.post("/", response_model=list)
async def search_documents(query: SearchQuery):
    """Search for similar documents"""
    try:
        start_time = time.time()

        # Embed the query
        query_embedding = embedding_service.embed_text(query.query)

        # Search in ChromaDB
        results = vector_store.search(
            query_embedding=query_embedding,
            n_results=query.top_k or 5
        )

        # Format results
        formatted_results = []
        if results["documents"] and results["documents"][0]:
            for i, doc in enumerate(results["documents"][0]):
                distance = results["distances"][0][i] if results.get("distances") else 0
                metadata = results["metadatas"][0][i] if results.get("metadatas") else {}

                formatted_results.append(SearchResult(
                    document=doc,
                    distance=float(distance),
                    metadata=metadata
                ))

        response_time = time.time() - start_time
        return {
            "results": formatted_results,
            "query": query.query,
            "response_time": response_time
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
