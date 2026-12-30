import json
import os
import urllib.error
import urllib.request

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="NEXUS AI API", version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://sumitraj-ops.github.io",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

AGENTS = [
    {"id": "supervisor", "name": "Main AI Brain", "status": "ready"},
    {"id": "research", "name": "Research Agent", "status": "ready"},
    {"id": "coding", "name": "Coding Agent", "status": "ready"},
    {"id": "data", "name": "Data Agent", "status": "ready"},
]


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)
    agent: str = Field(default="supervisor", max_length=40)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "nexus-ai-api",
        "ai_configured": bool(os.getenv("GEMINI_API_KEY")),
    }


@app.get("/api/agents")
def list_agents():
    return {"agents": AGENTS}


@app.post("/api/chat")
def chat(request: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="AI model is not configured. Add GEMINI_API_KEY to the backend environment.",
        )

    agent_instructions = {
        "supervisor": "You are NEXUS AI, the main supervisor. Understand the request, reason carefully, and provide a useful answer. Do not claim to have used tools that were not provided.",
        "research": "You are the NEXUS Research Agent. Provide structured research-style answers and clearly label uncertainty. Do not claim live browsing unless a tool was actually used.",
        "coding": "You are the NEXUS Coding Agent. Provide correct, secure, maintainable code and explain how to use it.",
        "data": "You are the NEXUS Data Agent. Help analyze data, calculations, and structured information. State assumptions.",
    }
    instruction = agent_instructions.get(request.agent, agent_instructions["supervisor"])
    model = os.getenv("GEMINI_MODEL", "gemini-3-flash-lite")
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        + model
        + ":generateContent"
    )
    payload = {
        "system_instruction": {"parts": [{"text": instruction}]},
        "contents": [{"role": "user", "parts": [{"text": request.message}]}],
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 2048},
    }
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as response:
            result = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:1000]
        raise HTTPException(status_code=502, detail="AI provider error: " + detail)
    except (urllib.error.URLError, TimeoutError):
        raise HTTPException(status_code=502, detail="Could not reach the AI provider.")

    try:
        answer = result["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError, TypeError):
        raise HTTPException(status_code=502, detail="AI provider returned an unexpected response.")

    return {"agent": request.agent, "reply": answer, "mode": "live-ai"}
