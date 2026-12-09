from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import RecordRead


class TaskCreate(BaseModel):
    id: UUID | None = None
    title: str = Field(min_length=1, max_length=200)
    kind: Literal["task", "event"] = "task"
    description: str | None = None
    done: bool = False
    due_at: datetime | None = None


class TaskUpdate(BaseModel):
    title: str = Field(default=None, min_length=1, max_length=200)
    kind: Literal["task", "event"] | None = None
    description: str | None = None
    done: bool | None = None
    due_at: datetime | None = None


class TaskRead(RecordRead):
    title: str
    kind: Literal["task", "event"]
    description: str | None
    done: bool
    due_at: datetime | None
