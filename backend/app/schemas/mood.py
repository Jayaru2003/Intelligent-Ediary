from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import RecordRead


class MoodCreate(BaseModel):
    id: UUID | None = None
    mood: str | None = Field(default=None, max_length=50)
    score: int = Field(ge=1, le=5)
    note: str | None = None


class MoodUpdate(BaseModel):
    mood: str | None = Field(default=None, max_length=50)
    score: int = Field(default=None, ge=1, le=5)
    note: str | None = None


class MoodRead(RecordRead):
    mood: str | None
    score: int
    note: str | None
