# DocuChat Pro - Visual Guide

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                           USER DEVICES                              │
│                      (Desktop/Tablet/Mobile)                        │
└───────────────────────────┬─────────────────────────────────────────┘
                            │
                    HTTP/REST (Ports 3000)
                            │
┌───────────────────────────▼─────────────────────────────────────────┐
│                    FRONTEND (React + TypeScript)                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Port 3000 - Vite Dev Server                               │   │
│  │  - Chat Interface (real-time streaming)                    │   │
│  │  - Document Upload (drag & drop)                           │   │
│  │  - Document Management                                     │   │
│  │  - Search Results                                          │   │
│  │  - Zustand State Management                                │   │
│  │  - Tailwind CSS Styling                                    │   │
│  └─────────────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────────────┘
                            │
                    HTTP/REST (Port 8000)
                            │
┌───────────────────────────▼─────────────────────────────────────────┐
│                   BACKEND (FastAPI + Python)                        │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Port 8000 - Uvicorn ASGI Server                           │   │
│  │  ┌───────────────────────────────────────────────────────┐ │   │
│  │  │  API ROUTES                                           │ │   │
│  │  │  POST   /api/documents/upload  - Upload documents    │ │   │
│  │  │  GET    /api/documents/list    - List documents      │ │   │
│  │  │  DELETE /api/documents/delete  - Delete documents    │ │   │
│  │  │  POST   /api/search/           - Vector search       │ │   │
│  │  │  POST   /api/chat/             - Chat response       │ │   │
│  │  │  POST   /api/chat/stream       - Chat streaming      │ │   │
│  │  │  GET    /health                - Health check        │ │   │
│  │  │  GET    /docs                  - API documentation   │ │   │
│  │  └───────────────────────────────────────────────────────┘ │   │
│  │                                                             │   │
│  │  ┌──────────────────────────────────────────────────────┐ │   │
│  │  │  CORE SERVICES                                       │ │   │
│  │  ├──────────────────────────────────────────────────────┤ │   │
│  │  │  1. Document Processor                              │ │   │
│  │  │     - Extract text from PDF/DOCX/TXT                │ │   │
│  │  │     - Intelligent chunking (1000 tokens)           │ │   │
│  │  │     - Metadata extraction                           │ │   │
│  │  │                                                      │ │   │
│  │  │  2. Embedding Service                               │ │   │
│  │  │     - HuggingFace all-MiniLM-L6-v2 model          │ │   │
│  │  │     - Free, no API key required                     │ │   │
│  │  │     - 384-dimensional vectors                       │ │   │
│  │  │                                                      │ │   │
│  │  │  3. Vector Store                                    │ │   │
│  │  │     - ChromaDB wrapper                              │ │   │
│  │  │     - Cosine similarity search                      │ │   │
│  │  │     - Metadata filtering                            │ │   │
│  │  │                                                      │ │   │
│  │  │  4. RAG Pipeline                                    │ │   │
│  │  │     - LangChain orchestration                       │ │   │
│  │  │     - Context building                             │ │   │
│  │  │     - LLM prompt engineering                        │ │   │
│  │  │     - Response streaming                            │ │   │
│  │  └──────────────────────────────────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─┬───────────────────────────────────────────────────────────────────┘
  │
  ├─────────────────────┬─────────────────────┬──────────────────┐
  │                     │                     │                  │
  │                     │                     │                  │
  ▼                     ▼                     ▼                  ▼
┌──────────────┐  ┌────────────────┐  ┌──────────────┐  ┌──────────────┐
│  ChromaDB    │  │   Groq API     │  │  HuggingFace │  │  LangSmith   │
│              │  │                │  │              │  │              │
│ Vector DB    │  │ LLM Model      │  │ Embeddings   │  │ Tracing &    │
│              │  │                │  │              │  │ Observability│
│ ✓ Local      │  │ ✓ Fast (<1s)   │  │ ✓ Free       │  │ ✓ Free tier  │
│ ✓ Persistent │  │ ✓ Streaming    │  │ ✓ No key req │  │ ✓ Full trace │
│ ✓ HNSW Index │  │ ✓ 32k context  │  │ ✓ 384 dims   │  │ ✓ Debugging  │
└──────────────┘  └────────────────┘  └──────────────┘  └──────────────┘
```

## Data Flow Diagrams

### Document Upload Flow

```
User selects file
    │
    ▼
[Browser]
    │
    ▼ FormData POST /api/documents/upload
[FastAPI]
    │
    ▼ File save
[./data/uploads/]
    │
    ▼ Extract text (PyPDF2/python-docx)
[Document Processor]
    │
    ▼ Split into chunks (overlap=200)
[Text Chunks]
    │
    ▼ Embed each chunk
[HuggingFace Embeddings]
    │
    ├─────────────────┬────────────────┐
    ▼                 ▼                ▼
[Chunk Text] [Embeddings] [Metadata]
    │                 │                │
    └─────────────────┴────────────────┘
                      │
                      ▼ Add to collection
                  [ChromaDB]
                      │
                      ▼ Store to disk
              [./data/chroma/]
                      │
                      ▼ Response
                  [Frontend]
                      │
                      ▼
            [Success Message + Count]
```

### Chat/Query Flow

```
User types question
    │
    ▼
[Chat Interface]
    │
    ▼ POST /api/chat/stream
[FastAPI]
    │
    ▼ Embed query
[HuggingFace Embeddings]
    │
    ▼ Vector similarity search
[ChromaDB]
    │
    ▼ Retrieve top-5 chunks
[Search Results]
    │
    ▼ Build context prompt
[LangChain]
    │
    ▼ Call LLM with context
[Groq API]
    │
    ▼ Stream response tokens
[FastAPI Stream]
    │
    ▼ WebSocket/EventStream
[Frontend]
    │
    ├─────────────────┬──────────────┐
    ▼                 ▼              ▼
[AI Response] [Message History] [Sources]
    │                 │              │
    └─────────────────┴──────────────┘
                      │
                      ▼
                  [Display in UI]
```

### Search Flow

```
User enters search term
    │
    ▼
[Search Panel]
    │
    ▼ POST /api/search/
[FastAPI]
    │
    ▼ Embed query
[HuggingFace]
    │
    ▼ Cosine similarity search
[ChromaDB]
    │
    ▼ Get top-5 results
[Results + Distances]
    │
    ├──────────────┬───────────────┬──────────────┐
    ▼              ▼               ▼              ▼
[Text]      [Distance]      [Relevance]    [Source]
    │              │               │              │
    └──────────────┴───────────────┴──────────────┘
                       │
                       ▼
                  [Format Results]
                       │
                       ▼
                   [Return JSON]
                       │
                       ▼
                  [Display in UI]
```

## Component Hierarchy

```
App
├── Header
│   ├── Menu Toggle
│   ├── Page Title
│   └── Error Alert
│
├── Sidebar
│   ├── Branding
│   ├── Navigation Tabs
│   │   ├── Chat Tab
│   │   ├── Search Tab
│   │   └── Documents Tab
│   └── Connection Status
│
└── Main Content
    ├── ChatInterface (Chat Tab)
    │   ├── MessageList
    │   │   ├── UserMessage
    │   │   ├── AssistantMessage
    │   │   └── LoadingIndicator
    │   └── InputForm
    │       ├── TextInput
    │       └── SendButton
    │
    ├── SearchPanel (Search Tab)
    │   ├── SearchForm
    │   │   ├── QueryInput
    │   │   └── SearchButton
    │   └── ResultsList
    │       └── ResultItem (repeating)
    │
    └── DocumentListView (Documents Tab)
        ├── DocumentList
        │   └── DocumentItem (repeating)
        │       ├── FileName
        │       ├── ChunkCount
        │       └── DeleteButton
        │
        └── DocumentUpload
            ├── DropZone
            └── UploadButton
```

## Technology Stack Visualization

```
┌──────────────────────────────────────────────────────┐
│              APPLICATION LAYER                        │
│  ┌────────────────────────────────────────────────┐ │
│  │ React 18 + TypeScript + Vite (Frontend)       │ │
│  └────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
                         │
┌──────────────────────────────────────────────────────┐
│              SERVICE LAYER                            │
│  ┌────────────────────────────────────────────────┐ │
│  │ FastAPI + Uvicorn + Python (Backend)          │ │
│  └────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
┌────────▼──────┐ ┌─────▼──────┐ ┌────▼─────────┐
│  AI LAYER     │ │ DATA LAYER │ │ OPS LAYER    │
├───────────────┤ ├────────────┤ ├──────────────┤
│ • Groq API    │ │ • ChromaDB │ │ • Docker     │
│ • LangChain   │ │ • HuggingFC│ │ • Compose    │
│ • LangSmith   │ │ • SQLite   │ │ • Health Chk │
└───────────────┘ └────────────┘ └──────────────┘
```

## Performance Timeline

```
User Query
    │
    ▼ (0ms)
Receive & Parse
    │
    ├─→ Embed Query ................... ~100ms
    │
    ├─→ Search ChromaDB ............... ~300-500ms
    │
    ├─→ Build Context ................. ~50ms
    │
    ├─→ Stream LLM Response ........... ~1000-1500ms
    │
    └─→ Format & Return ............... ~50ms

    ═════════════════════════════════════════
    Total: ~1800ms (target: <2000ms) ✓
```

## File Organization

```
DocuChat Pro/
├── 📄 Documentation
│   ├── README.md
│   ├── QUICKSTART.md
│   ├── SETUP.md
│   ├── ARCHITECTURE.md
│   ├── PROJECT_SUMMARY.md
│   ├── IMPLEMENTATION_COMPLETE.md
│   ├── INDEX.md
│   └── VISUAL_GUIDE.md (this file)
│
├── 🔧 Configuration
│   ├── .env (API keys)
│   ├── .gitignore
│   ├── docker-compose.yml
│   └── requirements.txt
│
├── 🐍 Backend (Python)
│   └── backend/
│       ├── main.py
│       ├── api/ (routes)
│       ├── core/ (services)
│       ├── models/ (schemas)
│       ├── config/ (settings)
│       ├── Dockerfile
│       └── requirements.txt
│
├── ⚛️  Frontend (React)
│   └── frontend/
│       ├── src/
│       │   ├── components/
│       │   ├── services/
│       │   ├── store/
│       │   ├── types/
│       │   ├── App.tsx
│       │   └── main.tsx
│       ├── package.json
│       ├── vite.config.ts
│       ├── tailwind.config.js
│       └── Dockerfile
│
└── 📊 Data
    └── data/
        ├── chroma/          (ChromaDB storage)
        └── uploads/         (Temporary files)
```

## Deployment Architecture

```
┌──────────────────────────────────────────────────┐
│         Development Environment                  │
│  ┌─────────┐         ┌─────────┐                │
│  │Frontend │         │Backend  │                │
│  │:3000   ◄──API────►│:8000    │                │
│  └─────────┘         └────┬────┘                │
│                           │                     │
│                    ┌──────▼──────┐              │
│                    │ChromaDB      │              │
│                    │./data/chroma │              │
│                    └──────────────┘              │
└──────────────────────────────────────────────────┘

                          │
                Docker-compose
                          │
                          ▼

┌──────────────────────────────────────────────────┐
│         Production Environment                   │
│  ┌────────────────────────────────────────────┐ │
│  │  Docker Container Frontend                │ │
│  │  Nginx Reverse Proxy                      │ │
│  │  Port: 3000 (external: 80/443)           │ │
│  └────────────────────────────────────────────┘ │
│                                                  │
│  ┌────────────────────────────────────────────┐ │
│  │  Docker Container Backend                 │ │
│  │  FastAPI + Uvicorn                        │ │
│  │  Port: 8000 (external: 443)               │ │
│  └────────────────────────────────────────────┘ │
│           │                                      │
│           ▼                                      │
│  ┌────────────────────────────────────────────┐ │
│  │  Docker Volume: ChromaDB                  │ │
│  │  Persistent storage                       │ │
│  └────────────────────────────────────────────┘ │
│                                                  │
│  External Services:                             │
│  • Groq API (Cloud)                            │
│  • LangSmith (Cloud)                           │
│  • HuggingFace (Cloud)                         │
└──────────────────────────────────────────────────┘
```

## State Management Flow (Zustand)

```
ChatStore
├── messages: ChatMessage[]
│   ├── id: string
│   ├── role: 'user' | 'assistant'
│   ├── content: string
│   ├── sources?: string[]
│   └── timestamp: number
│
├── documents: Document[]
│   ├── source: string
│   └── chunks: number
│
├── isLoading: boolean
├── error: string | null
├── currentQuery: string
│
└── Actions
    ├── addMessage()
    ├── clearMessages()
    ├── setLoading()
    ├── setError()
    ├── setCurrentQuery()
    ├── setDocuments()
    ├── addDocument()
    └── removeDocument()
```

## API Endpoint Summary

```
DOCUMENTS
  POST   /api/documents/upload        Input: File    Output: {id, filename, chunks}
  GET    /api/documents/list          Input: -       Output: {documents, total}
  DELETE /api/documents/delete/{id}   Input: id      Output: {status, message}

SEARCH
  POST   /api/search/                 Input: {query, top_k}
                                      Output: {results, query, response_time}

CHAT (RAG)
  POST   /api/chat/                   Input: {query, top_k}
                                      Output: {answer, sources, response_time}
  POST   /api/chat/stream             Input: {query, top_k}
                                      Output: Streaming JSON chunks

HEALTH
  GET    /health                      Output: {status, message}
  GET    /                            Output: {status, message}

DOCS
  GET    /docs                        OpenAPI Swagger UI
  GET    /redoc                       ReDoc documentation
```

## Request/Response Examples

### Upload Document
```
POST /api/documents/upload
Content-Type: multipart/form-data

file: [PDF/DOCX/TXT file]

Response 200:
{
  "id": "uuid",
  "filename": "document.pdf",
  "status": "success",
  "message": "Document processed successfully with 42 chunks",
  "chunks": 42
}
```

### Chat Query
```
POST /api/chat/
Content-Type: application/json

{
  "query": "What is this document about?",
  "top_k": 5
}

Response 200:
{
  "answer": "This document is about...",
  "sources": ["document.pdf"],
  "response_time": 1.823
}
```

### Search
```
POST /api/search/
Content-Type: application/json

{
  "query": "important information",
  "top_k": 5
}

Response 200:
{
  "results": [
    {
      "document": "Text snippet...",
      "distance": 0.15,
      "metadata": {"source": "document.pdf"}
    },
    ...
  ],
  "query": "important information",
  "response_time": 0.482
}
```

## Quick Reference Cards

### Backend Commands
```
# Setup
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run
python -m backend.main

# With custom port
API_PORT=8001 python -m backend.main

# Docker
docker build -f backend/Dockerfile -t docuchat-backend .
docker run -p 8000:8000 docuchat-backend
```

### Frontend Commands
```
# Setup
cd frontend
npm install

# Development
npm run dev

# Production build
npm run build

# Preview build
npm run preview

# Docker
docker build -f frontend/Dockerfile -t docuchat-frontend .
docker run -p 3000:3000 docuchat-frontend
```

### Docker Compose
```
# Start all services
docker-compose up

# Start specific service
docker-compose up backend
docker-compose up frontend

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Remove volumes
docker-compose down -v
```

---

**Visual Guide Complete!** 🎨

Use this guide to understand system architecture and data flows.
