# Intelligent E-Diary: Architecture

## 1. Overview

Offline-first system: web and mobile clients write to a local database first, then synchronize with a FastAPI backend that stores everything in PostgreSQL. AI runs in the backend.

```
┌──────────────────────┐        ┌──────────────────────┐
│ Web (React + TS)     │        │ Mobile (Flutter)     │
│ IndexedDB (Dexie)    │        │ SQLite (Drift)       │
│ sync queue           │        │ sync_queue           │
└──────────┬───────────┘        └──────────┬───────────┘
           │         HTTPS / JSON          │
           └───────────────┬───────────────┘
                           ▼
              ┌────────────────────────┐
              │ FastAPI backend        │
              │ auth · CRUD · sync API │
              │ AI services            │
              └───────┬───────┬────────┘
                      │       │
                      ▼       ▼
        ┌──────────────────┐  ┌─────────────────────┐
        │ PostgreSQL       │  │ External AI          │
        │ + pgvector       │  │ Hugging Face model   │
        └──────────────────┘  │ OpenAI API           │
                              └─────────────────────┘
```

## 2. Technology

| Layer | Technology |
|---|---|
| Web | React + TypeScript (Vite), Dexie.js |
| Mobile | Flutter + Dart, Drift (SQLite), Dio |
| Backend | Python 3.12, FastAPI, SQLAlchemy, Alembic |
| Database | PostgreSQL 16 + pgvector |
| AI | Hugging Face Transformers (sentiment), OpenAI API (summary, recommendations, embeddings, RAG) |
| Deployment | Web on cPanel (static); backend + DB on VPS or managed host (Docker) |

## 3. Folder structure

```
intelligent-ediary/
├── README.md
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── alembic/versions/
│   ├── tests/
│   └── app/
│       ├── main.py
│       ├── core/            config, database, security (JWT)
│       ├── models/          User, DiaryEntry, Task, MoodRecord, AIInsight
│       ├── schemas/         Pydantic models
│       ├── api/routes/      auth, entries, tasks, moods, sync, ai
│       ├── sync/            push/pull, conflict handling
│       └── services/ai/     sentiment, summary, mood, recommend, search, chat
├── web/
│   └── src/
│       ├── api/             API client
│       ├── db/              Dexie (IndexedDB)
│       ├── sync/            queue, online detection, auto + manual sync
│       ├── components/ pages/ hooks/ types/
├── mobile/
│   └── lib/
│       ├── core/            theme, routing
│       ├── data/local/      Drift tables + sync_queue
│       ├── data/remote/     API client
│       ├── sync/            connectivity monitor, sync service
│       └── features/        diary, tasks, mood, insights
└── docs/
    ├── SRS.md
    ├── ARCHITECTURE.md
    └── ROADMAP.md
```

## 4. Synchronization design

### 4.1 Local record fields
`id (UUID)`, `user_id`, content fields, `created_at`, `updated_at`, `version`, `sync_status` (pending / synced / failed), `is_deleted`.

### 4.2 Flow
1. User saves an entry; the client writes it locally with `sync_status = pending` and adds it to the sync queue.
2. When connectivity returns (or the user taps Sync), the client calls `POST /sync/push` with pending changes.
3. The server validates ownership, applies each change by UUID (idempotent), and returns per-record results.
4. The client marks accepted records `synced`; failed ones stay queued and retry with backoff.
5. The client calls `GET /sync/pull?since=<last_sync>` and applies remote changes.

### 4.3 Rules
- UUIDs are generated on the client.
- A pending record is never removed before the server confirms it.
- Deletions are soft deletes and sync like any other change.
- Conflicts: if a change's `base_version` is older than the server `version`, the server returns a conflict. First implementation is last-write-wins; later, keep both versions for the user.

## 5. AI design

| Module | Method | Input |
|---|---|---|
| Sentiment | Pretrained Hugging Face model | New or edited entry text |
| Summary | OpenAI API | Entries in the chosen period |
| Mood patterns | Python rules (streaks, averages, trends) | Mood scores + sentiment results |
| Recommendations | OpenAI API | Mood patterns, recent entries, tasks |
| Semantic search (optional) | Embeddings in pgvector | Query embedding |
| Chatbot (optional) | RAG over the user's entries | Retrieved entries + question |

Rules: AI queries are always filtered by `user_id`; AI output is labeled; mood insights are estimates, not medical advice; users can disable AI.

## 6. Security

- HTTPS everywhere; bcrypt password hashes; JWT with expiry.
- Every query scoped to the authenticated user.
- Send only required text to external AI services.
- Secrets in environment variables, never in the repository.

## 7. Deployment

| Component | Where |
|---|---|
| Web (static build) | cPanel `public_html` with `.htaccess` rewrite for React Router |
| Backend (FastAPI) | VPS with Docker, or Render / Railway / Fly.io |
| PostgreSQL + pgvector | Same VPS or managed PostgreSQL |
| Mobile | Play Store / App Store, or APK for demo |

Enable CORS for the web domain and set the API base URL in both clients.
