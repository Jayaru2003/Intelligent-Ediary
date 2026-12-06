# Intelligent E-Diary: Software Requirements Specification

## 1. Introduction

### 1.1 Purpose
Defines what the Intelligent E-Diary must do, as a shared reference for developers, supervisors and testers.

### 1.2 Scope
An offline-first diary system with web and mobile clients. Users write diary entries, tasks, events and moods with or without internet. Data synchronizes to a central PostgreSQL database. AI features analyze sentiment, summarize entries, detect mood patterns and recommend activities. Semantic search and a diary chatbot are optional.

### 1.3 Definitions
| Term | Meaning |
|---|---|
| Offline-first | Data is saved locally first and synchronized when online |
| Sync queue | Local list of changes not yet confirmed by the server |
| Soft delete | Marking a record deleted so the deletion can sync |
| RAG | Retrieval-Augmented Generation |
| Embedding | Numeric vector representing the meaning of text |
| LWW | Last-write-wins conflict resolution |

### 1.4 Technology
| Layer | Technology |
|---|---|
| Web | React + TypeScript, Dexie.js (IndexedDB) |
| Mobile | Flutter + Dart, Drift (SQLite) |
| Backend | Python, FastAPI |
| Database | PostgreSQL + pgvector |
| AI | Hugging Face sentiment model, OpenAI API |

## 2. Overall description

### 2.1 Product perspective
A React web client, a Flutter mobile client and a FastAPI backend with PostgreSQL. Each client has a local database and synchronizes through a sync API. AI modules run in the backend.

### 2.2 Major functions
- Registration, login, per-user data isolation
- Diary entries, tasks, events, mood records
- Offline entry on web and mobile
- Automatic and manual synchronization with conflict handling
- AI: sentiment, weekly summaries, mood patterns, recommendations
- Optional: semantic search, diary chatbot (RAG)

### 2.3 User classes
| Class | Description |
|---|---|
| Registered user | Writes and reviews diary data; primary user |
| Administrator | Maintains the system; no access to diary content |

### 2.4 Operating environment
- Web: current Chrome, Edge, Firefox, Safari
- Mobile: Android and iOS
- Server: Linux, Python 3.12, PostgreSQL 16 with pgvector

### 2.5 Assumptions
- Users get internet access at least occasionally.
- The OpenAI API is available.
- A pretrained sentiment model is used; no custom training required.

## 3. Functional requirements
Priority: E = Essential, H = High, O = Optional.

### 3.1 Authentication
| ID | Requirement | Pri |
|---|---|---|
| FR-1 | Register with email and password | E |
| FR-2 | Authenticate and issue expiring JWT tokens | E |
| FR-3 | Store passwords only as salted hashes | E |
| FR-4 | Return only data owned by the authenticated user | E |

### 3.2 Diary, tasks, events, moods
| ID | Requirement | Pri |
|---|---|---|
| FR-5 | Create, view, edit, delete diary entries | E |
| FR-6 | Create, edit, complete, delete tasks with optional due dates | E |
| FR-7 | Create and edit events | H |
| FR-8 | Record mood score 1-5 with optional note | E |
| FR-9 | Search by keyword and filter by date | H |

### 3.3 Offline entry and synchronization
| ID | Requirement | Pri |
|---|---|---|
| FR-10 | Save all changes locally first, no internet needed | E |
| FR-11 | Client-generated UUID and sync status (pending/synced/failed) per record | E |
| FR-12 | Keep a sync queue; never remove a pending record until the server confirms | E |
| FR-13 | Detect restored connectivity and sync automatically | E |
| FR-14 | Manual Sync button | H |
| FR-15 | Idempotent sync API; retries never create duplicates | E |
| FR-16 | Soft deletes that sync to all devices | E |
| FR-17 | Detect conflicts by version number; resolve with last-write-wins, optionally preserve both versions | E |
| FR-18 | Pull changes made on other devices since last sync | E |
| FR-19 | Show sync state (offline, syncing, up to date, failed) | H |

### 3.4 AI features
| ID | Requirement | Pri |
|---|---|---|
| FR-20 | Sentiment analysis: positive/neutral/negative with confidence, stored per entry | E |
| FR-21 | Daily, weekly and monthly summaries with main topics | E |
| FR-22 | Mood pattern analysis (e.g. consecutive low-mood days) with chart | E |
| FR-23 | Personalized activity recommendations | H |
| FR-24 | Semantic search using pgvector embeddings | O |
| FR-25 | Diary chatbot (RAG) using only the user's entries | O |
| FR-26 | Label AI output; state mood insights are estimates, not medical advice | E |
| FR-27 | User can turn AI processing off | H |

## 4. External interfaces

### 4.1 User interface
- Screens: login, diary list/editor, tasks, mood tracker, insights dashboard, settings
- Online/offline indicator and Sync button in both apps
- Dashboard shows sentiment, mood chart, weekly summary, recommendations

### 4.2 REST API
| Endpoint | Method | Purpose |
|---|---|---|
| /auth/register, /auth/login | POST | Create account, obtain token |
| /entries, /tasks, /moods | GET, POST, PUT, DELETE | CRUD |
| /sync/push | POST | Upload pending changes |
| /sync/pull?since= | GET | Download changes since timestamp |
| /ai/sentiment | POST | Sentiment of a text |
| /ai/summary?period= | GET | Day/week/month summary |
| /ai/mood-patterns | GET | Mood insights |
| /ai/recommendations | GET | Recommendations |
| /ai/search, /ai/chat | POST | Optional search and chatbot |

All endpoints except register/login require a bearer token and use JSON over HTTPS.

### 4.3 External services
OpenAI API (summaries, recommendations, embeddings, chatbot); Hugging Face model (sentiment).

### 4.4 Hardware
No special hardware. Mobile uses device storage and network status.

## 5. Non-functional requirements
| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Performance | Local save under 1 second, online or offline |
| NFR-2 | Performance | Sync of 100 pending changes under 10 seconds |
| NFR-3 | Performance | Sentiment under 5 seconds; summary under 20 seconds |
| NFR-4 | Security | HTTPS, hashed passwords, expiring tokens |
| NFR-5 | Security | Every query filtered by authenticated user ID, including AI retrieval |
| NFR-6 | Privacy | Send only needed text to AI services; allow opt-out |
| NFR-7 | Reliability | No data loss on crash, close or connection loss during sync |
| NFR-8 | Reliability | Automatic retry with increasing delay |
| NFR-9 | Usability | New user saves an entry within 1 minute without instructions |
| NFR-10 | Compatibility | Current major browsers; Android and iOS |
| NFR-11 | Maintainability | Migrations, tests for sync and AI, OpenAPI docs |
| NFR-12 | Scalability | Stateless API instances, one shared database |

## 6. Data requirements

### 6.1 Entities
| Entity | Key fields |
|---|---|
| User | id, email, hashed_password, created_at |
| DiaryEntry | id, user_id, title, content, sentiment_label, sentiment_score, embedding, created_at, updated_at, version, is_deleted |
| Task | id, user_id, title, done, due_at, created_at, updated_at, version, is_deleted |
| MoodRecord | id, user_id, mood, score, note, created_at, updated_at, version, is_deleted |
| AIInsight | id, user_id, kind, period, content, created_at |

### 6.2 Sync fields
| Field | Purpose |
|---|---|
| id | Client-generated UUID |
| user_id | Owner |
| created_at, updated_at | Timestamps |
| version | Conflict detection |
| sync_status | pending / synced / failed (local only) |
| is_deleted | Soft deletion flag |

Each local database also has a `sync_queue` table.

### 6.3 Rules
- No hard delete until all devices have synced the deletion.
- Retries reuse the same UUID.
- Embeddings are generated on the server.
- Users can export and delete all their data.

## 7. Constraints, risks, future work

### 7.1 Constraints
- Individual project of 3-6 months.
- React + TypeScript, Flutter, FastAPI, PostgreSQL.
- cPanel can host the static web frontend; backend, PostgreSQL with pgvector and AI need a VPS or managed platform.
- AI depends on pretrained models and an external API.

### 7.2 Risks
| Risk | Mitigation |
|---|---|
| Sync conflicts, duplicates | UUIDs, versions, idempotent API, offline/conflict tests |
| Time overrun | Core AI first; search and chatbot optional |
| AI API cost or outage | Cache results, limit requests, fall back to stored summary |
| Sensitive content exposed | HTTPS, per-user filtering, minimal text to AI, opt-out |
| Misleading mood insights | Label as estimates |

### 7.3 Future work
- Semantic search and RAG chatbot
- Let users choose between conflicting versions
- End-to-end encryption
- Push notifications and reminders
- Custom-trained mood model if required by the university
