from fastapi import APIRouter, UploadFile, File, HTTPException
from backend.models import DocumentUploadResponse
from backend.core import document_processor, embedding_service, vector_store
from backend.config import settings
import os
import uuid
import time

router = APIRouter(prefix="/api/documents", tags=["documents"])

# Store uploaded files temporarily
UPLOAD_DIR = "./data/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile = File(...)):
    """Upload and process a document"""
    try:
        # Generate unique ID
        doc_id = str(uuid.uuid4())
        file_path = os.path.join(UPLOAD_DIR, f"{doc_id}_{file.filename}")

        # Save file
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)

        # Extract text
        text = document_processor.extract_text(file_path)

        if not text.strip():
            raise HTTPException(status_code=400, detail="No text extracted from document")

        # Chunk text
        chunks = document_processor.chunk_text(
            text,
            chunk_size=settings.chunk_size,
            overlap=settings.chunk_overlap
        )

        # Generate embeddings
        embeddings = embedding_service.embed_documents(chunks)

        # Create chunk IDs
        chunk_ids = [f"{doc_id}_chunk_{i}" for i in range(len(chunks))]

        # Store in ChromaDB
        vector_store.add_documents(
            documents=chunks,
            ids=chunk_ids,
            embeddings=embeddings,
            metadatas=[
                {
                    "source": file.filename,
                    "doc_id": doc_id,
                    "chunk_index": i
                }
                for i in range(len(chunks))
            ]
        )

        # Clean up uploaded file
        os.remove(file_path)

        return DocumentUploadResponse(
            id=doc_id,
            filename=file.filename,
            status="success",
            message=f"Document processed successfully with {len(chunks)} chunks",
            chunks=len(chunks)
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/list")
async def list_documents():
    """List all uploaded documents"""
    try:
        all_docs = vector_store.get_all_documents()

        # Group by document
        documents = {}
        for i, metadata in enumerate(all_docs.get("metadatas", [])):
            doc_id = metadata.get("doc_id")
            source = metadata.get("source")
            if doc_id not in documents:
                documents[doc_id] = {"source": source, "chunks": 0}
            documents[doc_id]["chunks"] += 1

        return {"documents": list(documents.values()), "total": len(documents)}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/delete/{doc_id}")
async def delete_document(doc_id: str):
    """Delete a document"""
    try:
        all_docs = vector_store.get_all_documents()

        # Find all chunks for this document
        to_delete = []
        for i, metadata in enumerate(all_docs.get("metadatas", [])):
            if metadata.get("doc_id") == doc_id:
                to_delete.append(all_docs["ids"][i])

        if not to_delete:
            raise HTTPException(status_code=404, detail="Document not found")

        # Delete all chunks
        for chunk_id in to_delete:
            vector_store.delete_document(chunk_id)

        return {"status": "success", "message": f"Deleted {len(to_delete)} chunks"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
