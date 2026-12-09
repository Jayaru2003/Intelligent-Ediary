from fastapi import APIRouter, Query
from sqlalchemy import select

from app.api.deps import CurrentUser, DbSession
from app.models import AIInsight, DiaryEntry, MoodRecord, Task
from app.schemas.dashboard import SearchResponse, SearchResultItem

router = APIRouter(prefix="/search", tags=["search"])


@router.get("", response_model=SearchResponse)
def search_all(
    db: DbSession,
    user: CurrentUser,
    q: str = Query(default="", max_length=200),
) -> SearchResponse:
    term = q.strip().lower()
    if not term:
        return SearchResponse(query=q, results=[])

    results: list[SearchResultItem] = []

    entries = db.scalars(
        select(DiaryEntry)
        .where(DiaryEntry.user_id == user.id, DiaryEntry.is_deleted.is_(False))
        .order_by(DiaryEntry.created_at.desc())
    ).all()
    for entry in entries:
        tags_text = " ".join(entry.tags or []).lower()
        if term in entry.title.lower() or term in entry.content.lower() or term in tags_text:
            prefix = "[Draft] " if entry.is_draft else ""
            results.append(
                SearchResultItem(
                    kind="entry",
                    id=entry.id,
                    title=f"{prefix}{entry.title or 'Untitled reflection'}",
                    snippet=entry.content[:140],
                    route="/diary",
                    created_at=entry.created_at,
                )
            )

    tasks = db.scalars(
        select(Task)
        .where(Task.user_id == user.id, Task.is_deleted.is_(False))
        .order_by(Task.created_at.desc())
    ).all()
    for task in tasks:
        if term in task.title.lower() or term in (task.description or "").lower():
            results.append(
                SearchResultItem(
                    kind="task",
                    id=task.id,
                    title=task.title,
                    snippet=task.description or ("Completed" if task.done else "Pending task"),
                    route="/tasks",
                    created_at=task.created_at,
                )
            )

    moods = db.scalars(
        select(MoodRecord)
        .where(MoodRecord.user_id == user.id, MoodRecord.is_deleted.is_(False))
        .order_by(MoodRecord.created_at.desc())
    ).all()
    for mood in moods:
        if term in (mood.mood or "").lower() or term in (mood.note or "").lower():
            results.append(
                SearchResultItem(
                    kind="mood",
                    id=mood.id,
                    title=f"{mood.mood or 'Mood check-in'} ({mood.score}/5)",
                    snippet=mood.note or "Mood log",
                    route="/mood",
                    created_at=mood.created_at,
                )
            )

    insights = db.scalars(
        select(AIInsight)
        .where(AIInsight.user_id == user.id)
        .order_by(AIInsight.created_at.desc())
    ).all()
    for insight in insights:
        if term in insight.content.lower():
            results.append(
                SearchResultItem(
                    kind="insight",
                    id=insight.id,
                    title="AI Insight",
                    snippet=insight.content[:140],
                    route="/insights",
                    created_at=insight.created_at,
                )
            )

    results.sort(key=lambda item: item.created_at, reverse=True)
    return SearchResponse(query=q, results=results[:20])
