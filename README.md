# Multi-Agent AI System

A zero-budget-first, modular AI workspace. The first milestone is a responsive installable web app (PWA) with a local demo agent router. Real model APIs and secure backend orchestration will be added in later milestones.

## Current MVP
- Responsive chat workspace for mobile and desktop
- Agent selector: Supervisor, Research, Coding, Data
- Demo task routing (clearly labelled; no external AI call yet)
- Installable PWA shell
- FastAPI starter backend with health and agent metadata endpoints

## Run the frontend
Open `frontend/index.html` in a browser, or serve the folder:
```bash
cd frontend
python -m http.server 8080
```

## Run the backend
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.main:app --reload
```
Then open http://127.0.0.1:8000/health

## Important
The current demo responses are rule-based placeholders, not a connected LLM. Never put API keys in frontend files or commit secrets. Later phases will add authentication, PostgreSQL, model adapters, durable task state, and agent orchestration.
