from pydantic import BaseModel
from typing import Optional, List

class DocumentUploadResponse(BaseModel):
    id: str
    filename: str
    status: str
    message: str
    chunks: int

class SearchQuery(BaseModel):
    query: str
    top_k: Optional[int] = 5

class SearchResult(BaseModel):
    document: str
    distance: float
    metadata: dict

class ChatRequest(BaseModel):
    query: str
    top_k: Optional[int] = 5

class ChatResponse(BaseModel):
    answer: str
    sources: List[str]
    response_time: float

class HealthResponse(BaseModel):
    status: str
    message: str
