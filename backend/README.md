# Backend

FastAPI API for auth and user-owned diary entries, tasks, and mood records. Schema changes are managed with Alembic; the API does not create tables automatically.

## Run locally

From the repository root, copy `.env.example` to `.env`, then start PostgreSQL with pgvector:

```powershell
Copy-Item .env.example .env
docker compose up -d db
```

Set up Python 3.12 and install the backend dependencies:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

The Compose database defaults match `.env.example`. For local development, change `SECRET_KEY` in `.env` before starting the API.

## Migrate

From `backend/` with the virtual environment active:

```powershell
alembic upgrade head
```

## Start the API

```powershell
uvicorn app.main:app --reload
```

Interactive OpenAPI documentation is available at `http://localhost:8000/docs`; health check: `http://localhost:8000/health`.

## Test

```powershell
python -m pytest
```

The API exposes registration and login at `/auth/register` and `/auth/login`. Authenticated CRUD routes are `/entries`, `/tasks`, and `/moods`. Supply `Authorization: Bearer <access_token>` for data routes.
