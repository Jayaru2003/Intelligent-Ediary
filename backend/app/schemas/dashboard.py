from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ProfileRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: EmailStr
    display_name: str
    plan_label: str
    theme: Literal["light", "dark"]
    daily_reminder: bool
    ai_enabled: bool


class ProfileUpdate(BaseModel):
    display_name: str | None = Field(default=None, min_length=1, max_length=100)
    plan_label: str | None = Field(default=None, min_length=1, max_length=50)
    theme: Literal["light", "dark"] | None = None
    daily_reminder: bool | None = None
    ai_enabled: bool | None = None


class MoodDayPoint(BaseModel):
    day: str
    date: str
    score: int | None
    mood: str | None
    note: str | None


class CurrentMoodSummary(BaseModel):
    mood: str
    score: int
    note: str | None
    created_at: datetime


class AIInsightSummary(BaseModel):
    headline: str
    tip: str
    mood_change_percent: int | None


class WeeklySummaryRead(BaseModel):
    narrative: str
    top_themes: list[str]
    dominant_sentiment: str
    entries_count: int
    checkins_count: int
    completed_tasks_count: int


class NotificationItem(BaseModel):
    id: str
    title: str
    message: str
    kind: Literal["task", "streak", "insight"]
    created_at: datetime


class DashboardSummaryRead(BaseModel):
    display_name: str
    total_entries: int
    entries_this_week: int
    writing_streak_days: int
    streak_delta: int
    current_mood: CurrentMoodSummary | None
    tasks_pending: int
    tasks_due_today: int
    tasks_completed: int
    mood_week: list[MoodDayPoint]
    ai_insight: AIInsightSummary
    weekly_summary: WeeklySummaryRead
    notifications: list[NotificationItem]


class StoredInsightRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    kind: str
    period: str
    content: str
    created_at: datetime


class InsightsOverviewRead(BaseModel):
    summary: WeeklySummaryRead
    ai_insight: AIInsightSummary
    mood_distribution: dict[int, int]
    sentiment_counts: dict[str, int]
    history: list[StoredInsightRead]


class AssistantChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class AssistantSourceRef(BaseModel):
    kind: Literal["entry", "task", "mood"]
    id: str
    title: str
    snippet: str


class AssistantChatResponse(BaseModel):
    reply: str
    suggestions: list[str]
    sources: list[AssistantSourceRef]


class SearchResultItem(BaseModel):
    kind: Literal["entry", "task", "mood", "insight"]
    id: str
    title: str
    snippet: str
    route: str
    created_at: datetime


class SearchResponse(BaseModel):
    query: str
    results: list[SearchResultItem]
