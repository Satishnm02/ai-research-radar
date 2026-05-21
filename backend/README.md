# Research Radar AI — Backend

## Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Configure

Edit `.env`:
```
GROQ_API_KEY=your_key_here
```

Get your Groq API key free at: https://console.groq.com

## Run

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## API Docs

Open: http://localhost:8000/docs

## Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/research/query | Full intelligence report |
| GET  | /api/research/trending | Trending topics |
| POST | /api/analysis/contradictions | Contradiction analysis |
| POST | /api/forecast/generate | Technology forecasts |
| POST | /api/startup/generate | Startup opportunities |
| GET  | /health | System health |