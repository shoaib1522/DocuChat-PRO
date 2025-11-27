# DocuChat Pro - Setup & Deployment Guide

## Table of Contents
1. [Local Development Setup](#local-development-setup)
2. [Docker Setup](#docker-setup)
3. [Configuration](#configuration)
4. [First Run](#first-run)
5. [Troubleshooting](#troubleshooting)
6. [Production Deployment](#production-deployment)

## Local Development Setup

### Prerequisites

**System Requirements:**
- Python 3.8+ (test with `python --version`)
- Node.js 18+ (test with `node --version`)
- 4GB RAM minimum
- 2GB free disk space

**API Keys Needed:**
- Groq API Key (free from https://console.groq.com)
- LangSmith API Key (free from https://smith.langchain.com)

### Step 1: Clone/Extract Project

```bash
cd DocuChat-Pro
```

### Step 2: Backend Setup

#### Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Mac/Linux:**
```bash
python -m venv venv
source venv/bin/activate
```

You should see `(venv)` in your terminal.

#### Install Dependencies

```bash
pip install -r requirements.txt
```

This installs:
- FastAPI, Uvicorn
- LangChain, LangSmith
- ChromaDB
- HuggingFace embeddings
- Document processors (PyPDF2, python-docx)

**Installation time:** ~5-10 minutes

#### Configure Environment

```bash
# Check .env file has API keys
cat .env  # Mac/Linux
type .env # Windows
```

Required keys:
```
GROQ_API_KEY=your_key_here
LANGSMITH_API_KEY=your_key_here
```

#### Start Backend

```bash
python -m backend.main
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

**Verify:**
- Visit http://localhost:8000/docs
- Visit http://localhost:8000/health

### Step 3: Frontend Setup

**In a new terminal:**

```bash
cd frontend
npm install
```

**Installation time:** ~2-3 minutes

#### Start Frontend Development Server

```bash
npm run dev
```

You should see:
```
  VITE v5.0.0  ready in ... ms

  ➜  Local:   http://localhost:3000/
  ➜  press h to show help
```

**Verify:**
- Visit http://localhost:3000
- You should see the DocuChat Pro interface

### Step 4: Test the System

1. **Upload a Document:**
   - Go to "Documents" tab
   - Click "Upload New Document"
   - Drag & drop a PDF/DOCX/TXT file
   - Wait for "Successfully uploaded" message

2. **Ask a Question:**
   - Go to "Chat" tab
   - Type: "What is this document about?"
   - Press Enter or click Send
   - Wait for AI response with sources

3. **Search Documents:**
   - Go to "Search" tab
   - Type a search query
   - View results with relevance scores

## Docker Setup

### Prerequisites

- Docker Desktop installed
- 4GB Docker memory allocated

### Option 1: Full Stack (Frontend + Backend)

```bash
# From project root
docker-compose up
```

This starts:
- Backend: http://localhost:8000
- Frontend: http://localhost:3000

**Logs:**
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

**Stop:**
```bash
docker-compose down
```

### Option 2: Backend Only

```bash
docker build -f backend/Dockerfile -t docuchat-backend .
docker run -p 8000:8000 \
  -e GROQ_API_KEY=your_key \
  -e LANGSMITH_API_KEY=your_key \
  docuchat-backend
```

### Option 3: Frontend Only

```bash
docker build -f frontend/Dockerfile -t docuchat-frontend .
docker run -p 3000:3000 \
  -e VITE_API_URL=http://localhost:8000 \
  docuchat-frontend
```

## Configuration

### Backend Configuration (.env)

```env
# Required API Keys
GROQ_API_KEY=gsk_...
LANGSMITH_API_KEY=lsv2_...

# Optional
OPENAI_API_KEY=sk_...           # For alternative embeddings
LANGSMITH_TRACING=true          # Enable LangSmith tracing
LANGSMITH_PROJECT=docuchat-pro  # Project name

# API Settings
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=true

# ChromaDB
CHROMA_DB_PATH=./data/chroma
CHROMA_COLLECTION_NAME=documents

# RAG Settings
CHUNK_SIZE=1000         # Tokens per chunk
CHUNK_OVERLAP=200       # Token overlap between chunks
TOP_K_RESULTS=5         # Documents to retrieve per query
```

### Frontend Configuration (.env)

```env
VITE_API_URL=http://localhost:8000
VITE_ENV=development
```

### Advanced Backend Settings

**In `backend/config/settings.py`:**

```python
# Embedding model
embedding_model = "all-MiniLM-L6-v2"  # or use OpenAI

# LLM model
groq_model = "mixtral-8x7b-32768"  # Fast model
# Other options:
# - "llama-3-70b-8192"
# - "llama-3-8b-8192"
```

## First Run

### Complete Checklist

- [ ] Python & Node installed
- [ ] Virtual environment created and activated
- [ ] `.env` file configured with API keys
- [ ] Backend dependencies installed
- [ ] Backend running on http://localhost:8000
- [ ] Backend health check passes (http://localhost:8000/health)
- [ ] Frontend dependencies installed
- [ ] Frontend running on http://localhost:3000
- [ ] Frontend loads without errors
- [ ] Can upload a test document
- [ ] Can ask a question and get response
- [ ] Can search documents

### Sample Test Document

**Create `test.txt`:**
```
DocuChat Pro is an enterprise document intelligence system built with:
- FastAPI for the backend
- React for the frontend
- ChromaDB for vector storage
- LangChain for RAG orchestration
- Groq for fast LLM inference

Key Features:
1. Upload and process documents
2. Ask questions about documents
3. Search documents semantically
4. Get AI-powered answers with sources
5. Real-time streaming responses
```

**Upload and test:**
1. Upload `test.txt`
2. Ask: "What is DocuChat Pro?"
3. Should return document content with citation

## Troubleshooting

### Backend Issues

**"ModuleNotFoundError"**
```bash
# Ensure virtual environment is activated
source venv/bin/activate  # Mac/Linux
venv\Scripts\activate     # Windows

# Reinstall requirements
pip install -r requirements.txt
```

**"Groq API Key Error"**
```bash
# Check .env file
cat .env

# Verify key is set
echo $GROQ_API_KEY  # Mac/Linux
echo %GROQ_API_KEY% # Windows
```

**"ChromaDB Error"**
```bash
# Remove corrupted database
rm -rf data/chroma

# Or on Windows
rmdir /s /q data\chroma

# Restart backend
python -m backend.main
```

**"Port 8000 already in use"**
```bash
# Find process using port 8000
lsof -i :8000  # Mac/Linux

# Kill process or use different port
API_PORT=8001 python -m backend.main
```

### Frontend Issues

**"npm: command not found"**
- Install Node.js from https://nodejs.org
- Restart terminal

**"ENOENT: no such file or directory"**
```bash
# Ensure you're in frontend directory
cd frontend

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**"API Connection Error"**
- Verify backend is running: http://localhost:8000/docs
- Check `VITE_API_URL` in frontend `.env`
- Frontend and backend must be on same machine or configured network

### Common Issues

**Issue: "Cannot upload documents"**
- Check file format (PDF, DOCX, TXT only)
- Check file size (should be <100MB)
- Check backend logs for errors

**Issue: "Getting slow responses"**
- First-time embeddings generation is slow
- Cached responses are faster
- Check system resources (RAM, CPU)

**Issue: "Results not relevant"**
- Increase `TOP_K_RESULTS` in `.env`
- Improve `CHUNK_SIZE` for your documents
- Use specific, detailed queries

**Issue: "Out of memory"**
- Reduce `CHUNK_SIZE` if processing large documents
- Process fewer documents at once
- Increase system RAM

## Production Deployment

### Prerequisites for Production

- Reverse proxy (nginx, Traefik)
- HTTPS/SSL certificates
- Database (PostgreSQL recommended)
- Redis for caching
- Monitoring & logging
- Backups strategy

### Docker Compose Production

**docker-compose.prod.yml:**
```yaml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: backend/Dockerfile
    restart: always
    ports:
      - "8000:8000"
    environment:
      - GROQ_API_KEY=${GROQ_API_KEY}
      - LANGSMITH_API_KEY=${LANGSMITH_API_KEY}
      - DEBUG=false
    volumes:
      - ./data:/app/data
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: .
      dockerfile: frontend/Dockerfile
    restart: always
    ports:
      - "3000:3000"
    environment:
      - VITE_API_URL=https://api.yourdomain.com
    depends_on:
      - backend
```

**Deploy:**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Cloud Deployment (AWS Example)

```bash
# Push to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com

docker tag docuchat-backend:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/docuchat-backend:latest
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/docuchat-backend:latest

# Use ECS or EKS for orchestration
```

### Environment Setup

**Production `.env`:**
```env
# API Keys (use AWS Secrets Manager in production)
GROQ_API_KEY=***
LANGSMITH_API_KEY=***

# Settings
DEBUG=false
API_HOST=0.0.0.0
API_PORT=8000

# Database (if using PostgreSQL)
DATABASE_URL=postgresql://user:pass@db:5432/docuchat

# Redis (for caching)
REDIS_URL=redis://cache:6379
```

### Monitoring

**Set up monitoring for:**
- API response times
- Document processing latency
- Vector search performance
- Error rates
- API key quotas

### Backups

```bash
# Backup ChromaDB
tar -czf chroma_backup_$(date +%s).tar.gz data/chroma

# Backup to cloud
aws s3 cp chroma_backup_*.tar.gz s3://my-bucket/backups/
```

### Security Hardening

1. **Enable HTTPS:**
   ```bash
   # Use Let's Encrypt with nginx
   ```

2. **Add Authentication:**
   ```python
   # Implement JWT in FastAPI
   ```

3. **Rate Limiting:**
   ```bash
   # Configure nginx rate limiting
   ```

4. **API Key Rotation:**
   ```bash
   # Regularly rotate Groq & LangSmith keys
   ```

## Performance Optimization

### Backend Optimization

```python
# In settings.py
# Use GPU for embeddings if available
embedding_kwargs = {"device": "cuda"}

# Increase batch size for embeddings
batch_size = 32

# Enable query caching
cache_embeddings = True
```

### Frontend Optimization

```bash
# Build for production
npm run build

# Serve with compression
npm install -g serve
serve -s dist -c
```

### Database Optimization

```bash
# Index vector searches
PRAGMA optimize;

# Vacuum database
VACUUM;
```

## Next Steps

1. ✅ Complete local setup
2. ✅ Test core functionality
3. ⬜ Add authentication (Phase 2)
4. ⬜ Deploy to cloud
5. ⬜ Set up monitoring
6. ⬜ Enable caching
7. ⬜ Add database

## Getting Help

### Documentation
- README.md - Project overview
- ARCHITECTURE.md - Technical architecture
- API Docs - http://localhost:8000/docs

### Debugging
```bash
# Backend logs
tail -f backend.log

# Frontend logs
# Open browser DevTools (F12)
```

### Common Commands

```bash
# Backend
python -m backend.main          # Start
pip install -r requirements.txt # Update deps
python -m pytest               # Run tests

# Frontend
npm run dev                     # Dev server
npm run build                   # Build
npm run preview                 # Preview build
```

---

You're now ready to use DocuChat Pro! 🚀
