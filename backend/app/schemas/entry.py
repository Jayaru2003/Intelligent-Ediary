from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import RecordRead


class EntryCreate(BaseModel):
    id: UUID | None = None
    title: str = Field(default="", max_length=200)
    content: str


class EntryUpdate(BaseModel):
    title: str = Field(default=None, max_length=200)
    content: str = None


class EntryRead(RecordRead):
    title: str
    content: str
    sentiment_label: str | None
    sentiment_score: float | None
