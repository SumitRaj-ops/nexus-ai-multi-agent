from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Multi-Agent AI API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://127.0.0.1:8080"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

AGENTS = [
    {"id": "supervisor", "name": "Supervisor Agent", "status": "demo"},
    {"id": "research", "name": "Research Agent", "status": "demo"},
    {"id": "coding", "name": "Coding Agent", "status": "demo"},
    {"id": "data", "name": "Data Agent", "status": "demo"},
]

@app.get("/health")
def health():
    return {"status": "ok", "service": "multi-agent-ai-api", "mode": "starter"}

@app.get("/api/agents")
def list_agents():
    return {"agents": AGENTS}
