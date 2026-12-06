# Intelligent E-Diary: Roadmap

Plan for a 3-6 month individual final-year project. Adjust week counts to your deadline.

## Phase overview

| Phase | Focus | Duration | Gate (done when) |
|---|---|---|---|
| 0 | Planning and setup | Weeks 1-2 | SRS and architecture approved; repo, DB and tooling running |
| 1 | Backend core | Weeks 3-5 | Auth and CRUD APIs work and are tested |
| 2 | Web app | Weeks 6-8 | Web app does full CRUD online |
| 3 | Mobile app | Weeks 9-11 | Mobile app does full CRUD with Drift |
| 4 | Offline sync | Weeks 12-15 | Offline entry on web and mobile syncs correctly |
| 5 | Core AI | Weeks 16-19 | Sentiment, summary, mood patterns, recommendations working |
| 6 | Optional AI | Weeks 20-21 | Semantic search and/or chatbot (if time allows) |
| 7 | Testing and hardening | Weeks 22-23 | Test report, security checks, bugs fixed |
| 8 | Deployment and report | Weeks 24-26 | Live demo, final report, presentation ready |

## Phase details

### Phase 0: Planning and setup
- [ ] Finalize SRS and architecture
- [ ] Create monorepo (backend, web, mobile, docs)
- [ ] Set up PostgreSQL with pgvector (Docker)
- [ ] Set up Git, branches, `.env.example`

### Phase 1: Backend core
- [ ] Database models and Alembic migrations
- [ ] Register and login with JWT
- [ ] CRUD for entries, tasks, moods (per-user filtering)
- [ ] Automated tests for auth and CRUD
- [ ] OpenAPI docs reviewed

### Phase 2: Web app
- [ ] React + TypeScript project (Vite), routing, layout
- [ ] Login and register screens
- [ ] Diary, tasks and mood screens
- [ ] API client with token handling

### Phase 3: Mobile app
- [ ] Flutter project and navigation
- [ ] Drift tables for entries, tasks, moods, sync_queue
- [ ] Login and CRUD screens using local DB
- [ ] API client (Dio)

### Phase 4: Offline sync
- [ ] Sync fields on all tables (UUID, version, sync_status, is_deleted)
- [ ] `/sync/push` and `/sync/pull` with idempotent handling
- [ ] Web: Dexie storage, queue, online detection, auto + manual sync
- [ ] Mobile: connectivity monitor, sync service, retry with backoff
- [ ] Conflict handling (last-write-wins first)
- [ ] Tests: offline create/edit/delete, duplicate prevention, conflicts, failed sync retry

### Phase 5: Core AI
- [ ] Sentiment analysis (Hugging Face), stored per entry
- [ ] Weekly and daily summaries (OpenAI API)
- [ ] Mood pattern analysis and chart
- [ ] Personalized recommendations on dashboard
- [ ] AI labels, mood-insight disclaimer, opt-out setting

### Phase 6: Optional AI
- [ ] Embeddings in pgvector and semantic search
- [ ] RAG chatbot limited to the user's own entries

### Phase 7: Testing and hardening
- [ ] Unit and API tests for backend
- [ ] Manual tests on web and mobile (offline and online)
- [ ] Security review: HTTPS, per-user access, secrets
- [ ] Performance check against NFR targets
- [ ] Evaluate sentiment accuracy on sample entries for the report

### Phase 8: Deployment and report
- [ ] Deploy backend and PostgreSQL (VPS or managed host)
- [ ] Deploy web build to cPanel
- [ ] Build mobile APK for demo
- [ ] Final report, user guide, presentation, demo script

## Priorities if time runs short

1. Essential: auth, CRUD, offline sync, sentiment, weekly summary, mood patterns
2. High: recommendations, manual sync, search by keyword, sync status display
3. Optional: semantic search, chatbot, event management, notifications

## Risks to watch
- Sync is the hardest part: start it by week 12 at the latest and test early.
- Keep AI cost low: cache results and limit requests.
- Keep optional features out of the plan until Phases 1-5 are stable.
