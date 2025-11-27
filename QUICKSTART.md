# DocuChat Pro - Quick Start Guide

## Setup Instructions

### 1. Install Dependencies

```bash
# Windows
run.bat

# Mac/Linux
chmod +x run.sh
./run.sh
```

Or manually:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure Environment Variables

The `.env` file is already set up with:
- ✅ Groq API Key
- ✅ LangSmith API Key
- ✅ ChromaDB path
- ✅ RAG settings

**⚠️ IMPORTANT**: The API keys in `.env` are real. Keep this file secret!

### 3. Run the Backend

```bash
# Activate virtual environment first
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Start the server
python -m backend.main
```

The API will be available at: **http://localhost:8000**

### 4. API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Available Endpoints

### Documents
- `POST /api/documents/upload` - Upload a document (PDF, DOCX, TXT)
- `GET /api/documents/list` - List all uploaded documents
- `DELETE /api/documents/delete/{doc_id}` - Delete a document

### Search
- `POST /api/search/` - Search documents by query

### Chat (RAG)
- `POST /api/chat/` - Ask questions about documents (get full response)
- `POST /api/chat/stream` - Stream chat responses in real-time

### Health
- `GET /health` - Health check
- `GET /` - API status

## Quick Test

### 1. Upload a Document

```bash
curl -X POST "http://localhost:8000/api/documents/upload" \
  -F "file=@your_document.pdf"
```

### 2. Ask a Question

```bash
curl -X POST "http://localhost:8000/api/chat/" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is this document about?",
    "top_k": 5
  }'
```

### 3. Search Documents

```bash
curl -X POST "http://localhost:8000/api/search/" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Search term",
    "top_k": 5
  }'
```

## Project Structure

```
DocuChat Pro/
├── backend/
│   ├── api/              # API endpoints
│   ├── core/             # Core services (embeddings, vector store)
│   ├── models/           # Pydantic schemas
│   ├── config/           # Settings and configuration
│   └── main.py           # FastAPI app
├── .env                  # Environment variables
├── requirements.txt      # Python dependencies
├── run.sh / run.bat      # Startup scripts
└── QUICKSTART.md         # This file
```

## Features

✅ Document upload & processing (PDF, DOCX, TXT)
✅ Vector embeddings with ChromaDB
✅ RAG (Retrieval-Augmented Generation) with Groq LLM
✅ Real-time chat interface
✅ Document search
✅ LangSmith observability & tracing

## Tech Stack

- **Backend**: FastAPI + Python
- **LLM**: Groq API (fast inference)
- **Embeddings**: HuggingFace (free, no API key needed)
- **Vector DB**: ChromaDB (local, free)
- **RAG**: LangChain
- **Observability**: LangSmith

## Performance Targets

- ⚡ Sub-2 second response times
- 📊 92% retrieval accuracy
- 📈 Handles 10k+ documents
- 🚀 Fast vector search with cosine similarity

## Next Steps

1. Test the API with sample documents
2. Upload your own documents
3. Ask questions about the documents
4. Build the React frontend (coming next)
5. Optimize retrieval accuracy and response times

## Troubleshooting

### Module not found errors
```bash
pip install -r requirements.txt
```

### ChromaDB errors
```bash
rm -rf data/chroma
python -m backend.main  # Will recreate it
```

### Groq API errors
Check that your GROQ_API_KEY in `.env` is correct.

## Support

Check the full architecture documentation in the `Plan` file for more details.
