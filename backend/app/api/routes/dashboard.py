from datetime import datetime, timezone

from fastapi import APIRouter
from sqlalchemy import select

from app.api.deps import CurrentUser, DbSession
from app.models import DiaryEntry, MoodRecord, Task
from app.schemas.dashboard import (
    CurrentMoodSummary,
    DashboardSummaryRead,
    NotificationItem,
)
from app.services.ai.analyzer import (
    MOOD_SCORE_NAMES,
    build_mood_week,
    build_notifications,
    compute_streak,
    generate_insights_and_summary,
    monday_of,
)
from app.services.profile import get_or_create_user_settings

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


def _load_user_records(db: DbSession, user_id: str) -> tuple[list[DiaryEntry], list[MoodRecord], list[Task]]:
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


def _as_utc_date(dt: datetime):
    return (dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt.astimezone(timezone.utc)).date()


@router.get("/summary", response_model=DashboardSummaryRead)
def get_dashboard_summary(db: DbSession, user: CurrentUser) -> DashboardSummaryRead:
    now = datetime.now(timezone.utc)
    today = now.date()
    week_start = monday_of(today)

    settings_row = get_or_create_user_settings(db, user)
    entries, moods, tasks = _load_user_records(db, user.id)

    entries_this_week = sum(1 for entry in entries if _as_utc_date(entry.created_at) >= week_start)
    streak_days, streak_delta = compute_streak(entries, moods, today)

    latest_mood = moods[0] if moods else None
    current_mood = (
        CurrentMoodSummary(
            mood=latest_mood.mood or MOOD_SCORE_NAMES.get(latest_mood.score, "Okay"),
            score=latest_mood.score,
            note=latest_mood.note,
            created_at=latest_mood.created_at,
        )
        if latest_mood is not None
        else None
    )

    open_tasks = [task for task in tasks if not task.done]
    tasks_due_today = sum(
        1 for task in open_tasks if task.due_at is not None and _as_utc_date(task.due_at) <= today
    )
    tasks_completed = sum(1 for task in tasks if task.done)

    mood_week = build_mood_week(moods, today)
    ai_insight, weekly_summary = generate_insights_and_summary(entries, moods, tasks, now)
    notifications = build_notifications(tasks, streak_days, ai_insight, now)

    return DashboardSummaryRead(
        display_name=settings_row.display_name,
        total_entries=len(entries),
        entries_this_week=entries_this_week,
        writing_streak_days=streak_days,
        streak_delta=streak_delta,
        current_mood=current_mood,
        tasks_pending=len(open_tasks),
        tasks_due_today=tasks_due_today,
        tasks_completed=tasks_completed,
        mood_week=mood_week,
        ai_insight=ai_insight,
        weekly_summary=weekly_summary,
        notifications=notifications,
    )


@router.get("/notifications", response_model=list[NotificationItem])
def get_notifications(db: DbSession, user: CurrentUser) -> list[NotificationItem]:
    now = datetime.now(timezone.utc)
    entries, moods, tasks = _load_user_records(db, user.id)
    streak_days, _ = compute_streak(entries, moods, now.date())
    ai_insight, _ = generate_insights_and_summary(entries, moods, tasks, now)
    return build_notifications(tasks, streak_days, ai_insight, now)
