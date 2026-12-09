from collections import Counter
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter
from sqlalchemy import select

from app.api.deps import CurrentUser, DbSession
from app.models import AIInsight, DiaryEntry, MoodRecord, Task
from app.schemas.dashboard import (
    AssistantChatRequest,
    AssistantChatResponse,
    InsightsOverviewRead,
    StoredInsightRead,
)
from app.services.ai.analyzer import (
    analyze_entry_sentiment,
    answer_assistant_question,
    generate_insights_and_summary,
)

router = APIRouter(prefix="/ai", tags=["ai"])


def _load_records(db: DbSession, user_id: str) -> tuple[list[DiaryEntry], list[MoodRecord], list[Task]]:
    entries = list(
        db.scalars(
            select(DiaryEntry)
            .where(
                DiaryEntry.user_id == user_id,
                DiaryEntry.is_deleted.is_(False),
                DiaryEntry.is_draft.is_(False),
            )
            .order_by(DiaryEntry.created_at.desc())
        ).all()
    )
    moods = list(
        db.scalars(
            select(MoodRecord)
            .where(MoodRecord.user_id == user_id, MoodRecord.is_deleted.is_(False))
            .order_by(MoodRecord.created_at.desc())
        ).all()
    )
    tasks = list(
        db.scalars(
            select(Task)
            .where(Task.user_id == user_id, Task.is_deleted.is_(False))
            .order_by(Task.created_at.desc())
        ).all()
    )
    return entries, moods, tasks


@router.get("/insights", response_model=InsightsOverviewRead)
def get_insights_overview(db: DbSession, user: CurrentUser) -> InsightsOverviewRead:
    now = datetime.now(timezone.utc)
    entries, moods, tasks = _load_records(db, user.id)
    ai_insight, summary = generate_insights_and_summary(entries, moods, tasks, now)

    mood_distribution: dict[int, int] = {score: 0 for score in range(1, 6)}
    for mood in moods:
        mood_distribution[mood.score] = mood_distribution.get(mood.score, 0) + 1

    sentiment_counts: Counter[str] = Counter()
    for entry in entries:
        label = entry.sentiment_label or analyze_entry_sentiment(entry.title, entry.content)[0]
        sentiment_counts[label] += 1

    history = list(
        db.scalars(
            select(AIInsight)
            .where(AIInsight.user_id == user.id)
            .order_by(AIInsight.created_at.desc())
            .limit(10)
        ).all()
    )

    return InsightsOverviewRead(
        summary=summary,
        ai_insight=ai_insight,
        mood_distribution=mood_distribution,
        sentiment_counts=dict(sentiment_counts),
        history=[StoredInsightRead.model_validate(item) for item in history],
    )


@router.post("/insights/refresh", response_model=StoredInsightRead, status_code=201)
def refresh_insights(db: DbSession, user: CurrentUser) -> AIInsight:
    now = datetime.now(timezone.utc)
    entries, moods, tasks = _load_records(db, user.id)
    ai_insight, summary = generate_insights_and_summary(entries, moods, tasks, now)

    record = AIInsight(
        id=str(uuid4()),
        user_id=user.id,
        kind="weekly_insight",
        period=now.date().isoformat(),
        content=f"{ai_insight.headline} {summary.narrative} {ai_insight.tip}",
        created_at=now,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.post("/assistant", response_model=AssistantChatResponse)
def chat_with_assistant(
    payload: AssistantChatRequest, db: DbSession, user: CurrentUser
) -> AssistantChatResponse:
    now = datetime.now(timezone.utc)
    entries, moods, tasks = _load_records(db, user.id)
    reply, suggestions, sources = answer_assistant_question(
        payload.message, entries, moods, tasks, now
    )
    return AssistantChatResponse(reply=reply, suggestions=suggestions, sources=sources)
