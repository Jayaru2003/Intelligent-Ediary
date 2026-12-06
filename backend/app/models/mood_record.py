from sqlalchemy import Integer, String, Text, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, SyncFields


class MoodRecord(SyncFields, Base):
    __tablename__ = "mood_records"
    __table_args__ = (CheckConstraint("score >= 1 AND score <= 5", name="ck_mood_score_range"),)

    mood: Mapped[str | None] = mapped_column(String(50))
    score: Mapped[int] = mapped_column(Integer, nullable=False)
    note: Mapped[str | None] = mapped_column(Text)
