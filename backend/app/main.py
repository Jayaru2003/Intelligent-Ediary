from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import ai, auth, crud, dashboard, profile, search
from app.core.config import settings
from app.models import DiaryEntry, MoodRecord, Task
from app.schemas.entry import EntryCreate, EntryRead, EntryUpdate
from app.schemas.mood import MoodCreate, MoodRead, MoodUpdate
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate
from app.services.ai.analyzer import analyze_entry_sentiment


def _enrich_diary_entry(record: DiaryEntry) -> None:
    label, score = analyze_entry_sentiment(record.title, record.content)
    record.sentiment_label = label
    record.sentiment_score = score


app = FastAPI(title="Intelligent E-Diary API", version="0.2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(dashboard.router)
app.include_router(ai.router)
app.include_router(search.router)
app.include_router(
    crud.build_crud_router(
        DiaryEntry,
        EntryCreate,
        EntryUpdate,
        EntryRead,
        "entries",
        "entries",
        on_before_save=_enrich_diary_entry,
    )
)
app.include_router(crud.build_crud_router(Task, TaskCreate, TaskUpdate, TaskRead, "tasks", "tasks"))
app.include_router(crud.build_crud_router(MoodRecord, MoodCreate, MoodUpdate, MoodRead, "moods", "moods"))


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
