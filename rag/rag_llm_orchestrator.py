from rag_llm import validate_query, rewrite_query
from rag_retrieval import retrieve
from rag_web import search_results
from llm_generator import generate_answer
from pydantic import BaseModel
from fastapi import FastAPI
from chat_llm import generate_chat
from typing import Any
app = FastAPI()
class QueryRequest(BaseModel):
    query: str
    history: list[str] = []

class QueryResponse(BaseModel):
    answer: Any
def run(query: str) -> str:
    """
    Full RAG pipeline:
      1. Validate   – reject non-scientific queries early
      2. Rewrite    – optimise query for vector retrieval
      3. Retrieve   – FAISS semantic search over local index
      4. Web search – Tavily + Google Scholar fallback (or supplement)
      5. Generate   – stream answer from NVIDIA Nemotron via context
    """

    # ── 1. Validate ──────────────────────────────────────────────────────────
    print("\n[Orchestrator] Validating query...")
    if not validate_query(query):
        msg = (
            "Your query does not appear to be a scientific question. "
            "Please ask something that can be answered using scientific "
            "literature or research."
        )
        print(f"[Orchestrator] Query rejected: {query}")
        return msg

    # ── 2. Rewrite ────────────────────────────────────────────────────────────
    print("[Orchestrator] Rewriting query for retrieval...")
    rewritten = rewrite_query(query)
    print(f"[Orchestrator] Rewritten query: {rewritten}")

    # ── 3. Local FAISS retrieval ──────────────────────────────────────────────
    print("[Orchestrator] Searching local FAISS index...")
    #local_results = retrieve(rewritten) or []

    # ── 4. Web / scholar search ───────────────────────────────────────────────
    print("[Orchestrator] Searching web / scholar sources...")
    web_results = search_results(rewritten) or []

    # Merge: local results first, then web; deduplicate by URL
    seen_urls = set()
    combined = []
    for r in  web_results:
        url = r.get("url")
        if url and url not in seen_urls:
            seen_urls.add(url)
            combined.append(r)

    if not combined:
        print("[Orchestrator] No results found from any source.")
        return "I could not find any relevant scientific sources to answer your question."

    print(f"[Orchestrator] Total unique results: {len(combined)}")

    # ── 5. Generate answer ────────────────────────────────────────────────────
    print("[Orchestrator] Generating answer...\n")
    answer = generate_answer(query, combined)

    return answer

@app.post("/query", response_model=QueryResponse)
def query_endpoint(request: QueryRequest):
    return {
        "answer": run(
            request.query
        )
    }
@app.post("/chatllm", response_model=QueryResponse)
def chat_endpoint(request: QueryRequest):
    return {
        "answer": generate_chat(
            request.query,
            request.history
        )
    }