# DeepScholar

DeepScholar is a full-stack scientific question-answering system powered by a Retrieval-Augmented Generation (RAG) pipeline. It combines semantic search over scientific literature, real-time web search, and Large Language Model (LLM) answer generation to provide accurate, evidence-based responses to scientific queries.

---

## 🏗 Architecture Components

DeepScholar consists of three primary components:

1. **Frontend (React/Vue)**: Handles user interaction and displays chat interfaces and citations.
2. **Express Backend (Node.js/TypeScript)**: Manages authentication (Clerk), chat sessions, message history (PostgreSQL), and acts as a gateway to the AI orchestrator.
3. **Python RAG Orchestrator (FastAPI)**: Runs the core AI pipelines, including query validation, semantic retrieval natively via FAISS, web search, and LLM generation.

---

## ✨ Core Features

- **Scientific Query Validation**: Rejects off-topic, non-scientific queries using LLM-based classification.
- **Semantic Vector Search**: Locally built FAISS index using Hierarchical Navigable Small World (HNSW) to retrieve relevant scientific text.
- **Real-Time Web Integration**: Enhances local retrieval with live data from Tavily and Google Scholar (via SerpAPI).
- **Advanced Answer Generation**: Uses high-performance models (like NVIDIA Nemotron and Cerebras Qwen) to stream answers with proper source citations.
- **Chat History & Persistence**: Fully functional conversation storage maintained in PostgreSQL.
- **Secure Authentication**: Built-in Clerk-based user sessions and API rate-limiting.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18+ & npm/yarn
- **Python**: v3.9+
- **Database**: PostgreSQL 13+
- **API Keys**: Clerk, Cerebras, NVIDIA, Tavily, SerpAPI, (Cohere optional)

---

### 1. Database & Backend Setup

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Variables:** Create a `.env` file in the `backend/` directory:
   ```env
   # Database Configuration
   DATABASE_URL=postgresql://user:password@localhost:5432/deepscholar

   # Clerk Authentication
   CLERK_SECRET_KEY=your_clerk_secret_key

   # Python Orchestrator Connection
   ORCHESTRATOR_URL=http://127.0.0.1:8000

   # Server Port
   PORT=8080
   ```

3. **Database Initialization:**
   ```bash
   # Create PostgreSQL database (requires Postgres CLI)
   createdb deepscholar

   # Run migrations to set up schema
   npx tsx db/migrations/runMigration.ts
   ```

4. **Start the Express Server:**
   ```bash
   # Development with hot-reload
   npm run dev

   # Or production
   npm run start
   ```

---

### 2. Python RAG Orchestrator Setup

1. **Set up Python Virtual Environment:**
   ```bash
   cd rag
   python -m venv venv

   # Activate (Windows)
   venv\Scripts\activate
   # Activate (macOS/Linux)
   source venv/bin/activate
   ```

2. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Environment Variables:** Ensure your API keys are accessible (either exported or via a `.env` in the `rag/` directory) for:
   - `CEREBRAS_API_KEY`
   - `NVIDIA_API_KEY`
   - `TAVILY_API_KEY`
   - `SERP_API_KEY`
   - `COHERE_API_KEY`

4. **Start the FastAPI Server:**
   ```bash
   uvicorn rag_llm_orchestrator:app --reload --port 8000
   ```

---

## 🗃️ Data Ingestion & FAISS Indexing (Optional)

The pre-built FAISS index sits in `faiss_output/index_hnsw.faiss`. If you wish to rebuild the index from new documents:

```bash
cd Sandbox/Data-ingestion

# Extract text and build standard index
python local-data-ingestion.py

# Convert standard index into optimized HNSW format
python convert_to_hsnw.py
```

---

## 🔌 API Endpoints Reference

### Express Backend Endpoints (Port 8080)

| Method | Endpoint               | Auth | Description                                      |
|--------|------------------------|------|--------------------------------------------------|
| POST   | `/auth/sync`           | ✓    | Syncs authenticated user from Clerk              |
| POST   | `/auth/logout`         | ✓    | Revokes the active session                       |
| GET    | `/chats`               | ✓    | Retrieves your chat history                      |
| POST   | `/chats`               | ✓    | Creates a new chat session                       |
| DELETE | `/chats/:id`           | ✓    | Deletes a specific chat                          |
| GET    | `/chats/:id/messages`  | ✓    | Fetches previous messages for a chat             |
| POST   | `/chats/:id/messages`  | ✓    | Submits a query to the Python pipeline           |

### Python Orchestrator Endpoints (Port 8000)

| Method | Endpoint   | Description                                              |
|--------|------------|----------------------------------------------------------|
| POST   | `/query`   | Full RAG pipeline (Retrieval + Web Search + Generation)  |
| POST   | `/chatllm` | Standard conversational LLM mode (No custom retrieval)   |
