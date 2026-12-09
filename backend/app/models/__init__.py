from sqlalchemy.ext.compiler import compiles
from pgvector.sqlalchemy import Vector

from app.models.base import Base
from app.models.user import User
from app.models.diary_entry import DiaryEntry
from app.models.task import Task
from app.models.mood_record import MoodRecord
from app.models.ai_insight import AIInsight
from app.models.user_settings import UserSettings


@compiles(Vector, "sqlite")
def compile_vector_for_sqlite(_type, _compiler, **_kw):
    return "TEXT"


__all__ = ["Base", "User", "DiaryEntry", "Task", "MoodRecord", "AIInsight", "UserSettings"]
