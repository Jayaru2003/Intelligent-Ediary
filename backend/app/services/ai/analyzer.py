from collections import Counter
from datetime import date, datetime, timedelta, timezone
import re

from app.models import DiaryEntry, MoodRecord, Task
from app.schemas.dashboard import (
    AIInsightSummary,
    AssistantSourceRef,
    CurrentMoodSummary,
    MoodDayPoint,
    NotificationItem,
    WeeklySummaryRead,
)

POSITIVE_WORDS = {
    "happy", "joy", "grateful", "thankful", "peaceful", "calm", "relaxed",
    "good", "great", "amazing", "wonderful", "love", "loved", "proud",
    "accomplished", "productive", "progress", "smile", "smiling", "bright",
    "hopeful", "energized", "refreshing", "serene", "blessed", "enjoyed",
}

EXCITED_WORDS = {
    "excited", "thrilled", "awesome", "fantastic", "celebrate", "victory",
    "won", "breakthrough", "inspired", "motivated", "ecstatic", "pumped",
}

CALM_WORDS = {
    "peaceful", "calm", "quiet", "gentle", "serene", "mindful", "breathe",
    "meditate", "sunset", "walk", "tea", "rest", "cozy", "still",
}

LOW_WORDS = {
    "sad", "tired", "exhausted", "anxious", "stressed", "overwhelmed",
    "worried", "lonely", "down", "frustrated", "angry", "upset", "hard",
    "difficult", "struggle", "bad", "rough", "cry", "crying", "burnout",
}

THEME_KEYWORDS: dict[str, set[str]] = {
    "studying and learning": {"study", "studying", "exam", "assignment", "class", "lecture", "read", "reading", "course", "learn", "learning", "notes"},
    "personal growth": {"growth", "reflect", "reflection", "journal", "habit", "mindful", "gratitude", "grateful", "goal", "goals", "self", "focus"},
    "work and projects": {"work", "project", "meeting", "deadline", "report", "team", "build", "code", "launch", "office"},
    "health and wellness": {"exercise", "workout", "run", "walk", "sleep", "yoga", "meditate", "water", "gym", "healthy", "rest"},
    "friends and family": {"friend", "friends", "family", "mom", "dad", "sister", "brother", "dinner", "call", "coffee", "together"},
}

MOOD_SCORE_NAMES = {
    1: "Rough",
    2: "Low",
    3: "Okay",
    4: "Happy",
    5: "Excited",
}


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z']+", text.lower())


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def analyze_entry_sentiment(title: str, content: str) -> tuple[str, float]:
    tokens = _tokenize(f"{title} {content}")
    if not tokens:
        return "Neutral", 0.5

    pos_hits = sum(1 for tok in tokens if tok in POSITIVE_WORDS)
    exc_hits = sum(1 for tok in tokens if tok in EXCITED_WORDS)
    calm_hits = sum(1 for tok in tokens if tok in CALM_WORDS)
    low_hits = sum(1 for tok in tokens if tok in LOW_WORDS)

    total_pos = pos_hits + exc_hits + calm_hits
    raw = 0.5 + (total_pos - low_hits) * 0.08
    score = round(max(0.05, min(0.98, raw)), 2)

    if low_hits > total_pos and low_hits >= 1:
        return "Low", score
    if exc_hits >= 1 and exc_hits >= calm_hits and score >= 0.62:
        return "Excited", score
    if calm_hits >= 1 and calm_hits >= exc_hits and score >= 0.56:
        return "Calm", score
    if total_pos >= 1 and score >= 0.58:
        return "Happy", score
    if len(tokens) >= 18:
        return "Reflective", score
    return "Neutral", score


def extract_themes(entries: list[DiaryEntry], tasks: list[Task]) -> list[str]:
    counts: Counter[str] = Counter()
    corpus = [
        f"{e.title} {e.content} {' '.join(getattr(e, 'tags', None) or [])}" for e in entries
    ] + [f"{t.title} {t.description or ''}" for t in tasks]
    for doc in corpus:
        words = set(_tokenize(doc))
        for theme, keywords in THEME_KEYWORDS.items():
            overlap = len(words & keywords)
            if overlap:
                counts[theme] += overlap
    if not counts:
        return ["daily reflection"]
    return [theme for theme, _ in counts.most_common(2)]


def compute_streak(entries: list[DiaryEntry], moods: list[MoodRecord], today: date) -> tuple[int, int]:
    active_days: set[date] = set()
    for entry in entries:
        active_days.add(_as_utc(entry.created_at).date())
    for mood in moods:
        active_days.add(_as_utc(mood.created_at).date())

    if not active_days:
        return 0, 0

    has_today = today in active_days
    cursor = today if has_today else today - timedelta(days=1)
    if cursor not in active_days:
        return 0, 0

    streak = 0
    while cursor in active_days:
        streak += 1
        cursor -= timedelta(days=1)

    return streak, (1 if has_today else 0)


def monday_of(day: date) -> date:
    return day - timedelta(days=day.weekday())


def build_mood_week(moods: list[MoodRecord], today: date) -> list[MoodDayPoint]:
    week_start = monday_of(today)
    by_day: dict[date, MoodRecord] = {}
    for mood in sorted(moods, key=lambda m: _as_utc(m.created_at)):
        by_day[_as_utc(mood.created_at).date()] = mood

    points: list[MoodDayPoint] = []
    for offset in range(7):
        day_date = week_start + timedelta(days=offset)
        record = by_day.get(day_date)
        points.append(
            MoodDayPoint(
                day=day_date.strftime("%a"),
                date=day_date.isoformat(),
                score=record.score if record else None,
                mood=(record.mood or MOOD_SCORE_NAMES.get(record.score)) if record else None,
                note=record.note if record else None,
            )
        )
    return points


def generate_insights_and_summary(
    entries: list[DiaryEntry],
    moods: list[MoodRecord],
    tasks: list[Task],
    now: datetime,
) -> tuple[AIInsightSummary, WeeklySummaryRead]:
    today = _as_utc(now).date()
    week_start = monday_of(today)
    prev_week_start = week_start - timedelta(days=7)

    week_entries = [e for e in entries if _as_utc(e.created_at).date() >= week_start]
    week_moods = [m for m in moods if _as_utc(m.created_at).date() >= week_start]
    prev_week_moods = [
        m for m in moods if prev_week_start <= _as_utc(m.created_at).date() < week_start
    ]
    completed_week_tasks = [
        t for t in tasks if t.done and _as_utc(t.updated_at).date() >= week_start
    ]

    this_avg = sum(m.score for m in week_moods) / len(week_moods) if week_moods else None
    prev_avg = sum(m.score for m in prev_week_moods) / len(prev_week_moods) if prev_week_moods else None

    mood_change_percent: int | None = None
    if this_avg is not None and prev_avg is not None and prev_avg > 0:
        mood_change_percent = round(((this_avg - prev_avg) / prev_avg) * 100)

    if this_avg is None:
        headline = "Start logging your daily mood to unlock personalized weekly trends."
        tip = "Tip: Take 30 seconds each evening to record how your day felt."
    elif mood_change_percent is not None and mood_change_percent > 0:
        headline = (
            f"You seem happier this week! Your mood has improved by "
            f"{mood_change_percent}% compared to last week."
        )
        tip = "Tip: Keep doing activities that make you happy!"
    elif mood_change_percent is not None and mood_change_percent < 0:
        headline = (
            f"Your mood dipped by {abs(mood_change_percent)}% compared to last week. "
            "Be gentle with yourself today."
        )
        tip = "Tip: A short walk or journaling one bright moment can help reset your day."
    elif this_avg >= 4.0:
        headline = "You’ve been radiating positive energy across your recent check-ins!"
        tip = "Tip: Note what gave you energy today so you can revisit it anytime."
    elif this_avg >= 3.0:
        headline = "Your emotional rhythm looks steady and grounded this week."
        tip = "Tip: Pair a quick gratitude line with your evening reflection."
    else:
        headline = "This week has carried heavier moments — thank you for checking in."
        tip = "Tip: Break pending tasks into small, kind steps and celebrate finishing one."

    themes = extract_themes(week_entries or entries[:5], tasks)
    theme_phrase = " and ".join(themes)

    sentiment_counter = Counter(
        (e.sentiment_label or analyze_entry_sentiment(e.title, e.content)[0])
        for e in (week_entries or entries[:5])
    )
    dominant_sentiment = sentiment_counter.most_common(1)[0][0] if sentiment_counter else "Calm"

    if this_avg is not None and this_avg >= 3.8:
        emotion_phrase = "positive emotions overall"
    elif this_avg is not None and this_avg >= 2.8:
        emotion_phrase = "balanced, thoughtful emotions overall"
    elif week_entries:
        emotion_phrase = f"a {dominant_sentiment.lower()} tone in your reflections"
    else:
        emotion_phrase = "a quiet start to your week"

    if week_entries or week_moods:
        narrative = (
            f"This week, you were mainly focused on {theme_phrase}. "
            f"You experienced {emotion_phrase}."
        )
    else:
        narrative = (
            "Write a short reflection or log a mood check-in to build your personalized weekly story."
        )

    return (
        AIInsightSummary(
            headline=headline,
            tip=tip,
            mood_change_percent=mood_change_percent,
        ),
        WeeklySummaryRead(
            narrative=narrative,
            top_themes=themes,
            dominant_sentiment=dominant_sentiment,
            entries_count=len(week_entries),
            checkins_count=len(week_moods),
            completed_tasks_count=len(completed_week_tasks),
        ),
    )


def build_notifications(
    tasks: list[Task],
    streak_days: int,
    ai_insight: AIInsightSummary,
    now: datetime,
) -> list[NotificationItem]:
    today = _as_utc(now).date()
    notifications: list[NotificationItem] = []

    due_today_tasks = [
        t for t in tasks if not t.done and t.due_at is not None and _as_utc(t.due_at).date() <= today
    ]
    if due_today_tasks:
        first_title = due_today_tasks[0].title
        extra = f" (+{len(due_today_tasks) - 1} more)" if len(due_today_tasks) > 1 else ""
        notifications.append(
            NotificationItem(
                id="notif-tasks-due",
                title="Tasks due today",
                message=f"You have {len(due_today_tasks)} pending task(s): {first_title}{extra}.",
                kind="task",
                created_at=now,
            )
        )

    if streak_days >= 2:
        notifications.append(
            NotificationItem(
                id="notif-streak",
                title=f"{streak_days}-day reflection streak",
                message="Your consistency is paying off — keep your daily reflection going!",
                kind="streak",
                created_at=now,
            )
        )

    notifications.append(
        NotificationItem(
            id="notif-ai-insight",
            title="New AI insight ready",
            message=ai_insight.headline,
            kind="insight",
            created_at=now,
        )
    )
    return notifications


def answer_assistant_question(
    question: str,
    entries: list[DiaryEntry],
    moods: list[MoodRecord],
    tasks: list[Task],
    now: datetime,
) -> tuple[str, list[str], list[AssistantSourceRef]]:
    q_tokens = set(_tokenize(question))
    scored_entries: list[tuple[int, DiaryEntry]] = []
    for entry in entries:
        e_tokens = set(_tokenize(f"{entry.title} {entry.content}"))
        overlap = len(q_tokens & e_tokens)
        scored_entries.append((overlap, entry))
    scored_entries.sort(key=lambda pair: (pair[0], _as_utc(pair[1].created_at)), reverse=True)

    relevant_entries = [e for score, e in scored_entries if score > 0][:3]
    if not relevant_entries and entries:
        relevant_entries = entries[:2]

    open_tasks = [t for t in tasks if not t.done]
    recent_moods = sorted(moods, key=lambda m: _as_utc(m.created_at), reverse=True)[:5]

    sources: list[AssistantSourceRef] = [
        AssistantSourceRef(
            kind="entry",
            id=e.id,
            title=e.title or "Untitled reflection",
            snippet=e.content[:120] + ("…" if len(e.content) > 120 else ""),
        )
        for e in relevant_entries
    ]
    for t in open_tasks[:2]:
        sources.append(
            AssistantSourceRef(
                kind="task",
                id=t.id,
                title=t.title,
                snippet="Pending task" + (f" · due {_as_utc(t.due_at).date().isoformat()}" if t.due_at else ""),
            )
        )

    avg_mood = round(sum(m.score for m in recent_moods) / len(recent_moods), 1) if recent_moods else None
    insight, summary = generate_insights_and_summary(entries, moods, tasks, now)
    q_lower = question.lower()

    if any(word in q_lower for word in ("task", "todo", "to-do", "due", "plan", "focus")):
        if open_tasks:
            top_titles = ", ".join(f'"{t.title}"' for t in open_tasks[:3])
            reply = (
                f"You currently have {len(open_tasks)} open task(s), starting with {top_titles}. "
                f"Based on your recent notes around {', '.join(summary.top_themes)}, tackling one small item first will build momentum."
            )
        else:
            reply = "Your task list is completely clear right now! This is a great moment for a calm reflection or planning tomorrow's priorities."
    elif any(word in q_lower for word in ("mood", "feel", "feeling", "happy", "stress", "anxious", "week")):
        mood_part = (
            f"Your recent mood average is {avg_mood}/5. " if avg_mood is not None else "You haven't logged a mood check-in yet. "
        )
        reply = f"{mood_part}{insight.headline} {insight.tip}"
    elif any(word in q_lower for word in ("summary", "pattern", "insight", "theme", "wrote")):
        reply = (
            f"{summary.narrative} You've recorded {len(entries)} total diary entries "
            f"and {summary.completed_tasks_count} completed task(s) this week."
        )
    elif relevant_entries:
        first = relevant_entries[0]
        label = first.sentiment_label or analyze_entry_sentiment(first.title, first.content)[0]
        reply = (
            f"Looking at your reflection \"{first.title or 'Untitled entry'}\" ({label.lower()} tone), "
            f"it connects closely with your focus on {', '.join(summary.top_themes)}. "
            f"{insight.tip}"
        )
    else:
        reply = (
            "I'm your Intelligent E-Diary companion! Once you add a few diary entries, tasks, or mood check-ins, "
            "I can spot emotional patterns, summarize your week, and help prioritize your day."
        )

    suggestions = [
        "How has my mood changed this week?",
        "What should I focus on next?",
        "Summarize my recent diary themes",
    ]
    return reply, suggestions, sources
