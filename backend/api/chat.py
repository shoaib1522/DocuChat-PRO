from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from backend.models import ChatRequest, ChatResponse
from backend.core import embedding_service, vector_store
from langchain_groq import ChatGroq
from langchain.prompts import PromptTemplate
from backend.config import settings
import time
import json

router = APIRouter(prefix="/api/chat", tags=["chat"])

# Initialize Groq LLM
llm = ChatGroq(
    groq_api_key=settings.groq_api_key,
    model_name=settings.groq_model,
    temperature=0.7,
)

# RAG Prompt Template
RAG_PROMPT = PromptTemplate(
    template="""You are a helpful document assistant. Answer the user's question based on the provided context.

Context:
{context}

Question: {question}

Answer: """,
    input_variables=["context", "question"]
)

@router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat with RAG - Question answering based on documents"""
    try:
        start_time = time.time()

        # Embed the query
        query_embedding = embedding_service.embed_text(request.query)

        # Search in ChromaDB
        search_results = vector_store.search(
            query_embedding=query_embedding,
            n_results=request.top_k or 5
        )

        # Extract relevant documents as context
        context = ""
        sources = []
        if search_results["documents"] and search_results["documents"][0]:
            for i, doc in enumerate(search_results["documents"][0]):
                context += f"\n{doc}\n"
                metadata = search_results["metadatas"][0][i] if search_results.get("metadatas") else {}
                source = metadata.get("source", "Unknown")
                if source not in sources:
                    sources.append(source)

        # Build the prompt
        prompt = RAG_PROMPT.format(context=context, question=request.query)

        # Get response from Groq
        response = llm.invoke(prompt)
        answer = response.content

        response_time = time.time() - start_time

        return ChatResponse(
            answer=answer,
            sources=sources,
            response_time=response_time
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/stream")
async def chat_stream(request: ChatRequest):
    """Stream chat responses"""
    try:
        # Embed the query
        query_embedding = embedding_service.embed_text(request.query)

        # Search in ChromaDB
        search_results = vector_store.search(
            query_embedding=query_embedding,
            n_results=request.top_k or 5
        )

        # Extract relevant documents as context
        context = ""
        sources = []
        if search_results["documents"] and search_results["documents"][0]:
            for i, doc in enumerate(search_results["documents"][0]):
                context += f"\n{doc}\n"
                metadata = search_results["metadatas"][0][i] if search_results.get("metadatas") else {}
                source = metadata.get("source", "Unknown")
                if source not in sources:
                    sources.append(source)

        # Build the prompt
        prompt = RAG_PROMPT.format(context=context, question=request.query)

        # Stream response from Groq
        async def generate():
            try:
                response = llm.invoke(prompt)
                chunk = {
                    "answer": response.content,
                    "sources": sources
                }
                yield json.dumps(chunk).encode() + b"\n"
            except Exception as e:
                error_chunk = {"error": str(e)}
                yield json.dumps(error_chunk).encode() + b"\n"

        return StreamingResponse(generate(), media_type="application/json")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
