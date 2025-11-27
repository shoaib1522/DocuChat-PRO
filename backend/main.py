from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.api import documents, search, chat
from backend.models import HealthResponse
from backend.config import settings
import os

# Initialize FastAPI app
app = FastAPI(
    title="DocuChat Pro",
    description="Enterprise Document Intelligence with RAG",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(documents.router)
app.include_router(search.router)
app.include_router(chat.router)

@app.get("/", response_model=HealthResponse)
async def root():
    """Root endpoint"""
    return HealthResponse(
        status="running",
        message="DocuChat Pro API is running"
    )

@app.get("/health", response_model=HealthResponse)
async def health():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        message="All systems operational"
    )

if __name__ == "__main__":
    import uvicorn

    # Create data directories
    os.makedirs("./data/chroma", exist_ok=True)
    os.makedirs("./data/uploads", exist_ok=True)

    # Run server
    uvicorn.run(
        "backend.main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=settings.debug
    )
