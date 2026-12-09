from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import RecordRead

MAX_PHOTO_CHARS = 7_500_000


def _normalize_tags(value: list[str] | None) -> list[str]:
    if not value:
        return []
    cleaned: list[str] = []
    seen: set[str] = set()
    for raw in value:
        tag = raw.strip().lstrip("#")[:32]
        if not tag:
            continue
        key = tag.lower()
        if key not in seen:
            seen.add(key)
            cleaned.append(tag)
        if len(cleaned) >= 20:
            break
    return cleaned


def _validate_photo(value: str | None) -> str | None:
    if value is None or value == "":
        return None
    if len(value) > MAX_PHOTO_CHARS:
        raise ValueError("Photo exceeds the maximum 5MB upload limit.")
    if not (
        value.startswith("data:image/")
        or value.startswith("https://")
        or value.startswith("http://")
    ):
        raise ValueError("Photo must be a valid image data URI or HTTP(S) URL.")
    return value


class EntryCreate(BaseModel):
    id: UUID | None = None
    title: str = Field(default="", max_length=200)
    content: str
    content_html: str | None = None
    mood: str | None = Field(default=None, max_length=32)
    tags: list[str] = Field(default_factory=list, max_length=20)
    photo_data: str | None = None
    is_private: bool = True
    is_draft: bool = False

    @field_validator("tags")
    @classmethod
    def check_tags(cls, v: list[str]) -> list[str]:
        return _normalize_tags(v)

    @field_validator("photo_data")
    @classmethod
    def check_photo(cls, v: str | None) -> str | None:
        return _validate_photo(v)


class EntryUpdate(BaseModel):
    title: str = Field(default=None, max_length=200)
    content: str = None
    content_html: str | None = None
    mood: str | None = Field(default=None, max_length=32)
    tags: list[str] = None
    photo_data: str | None = None
    is_private: bool = None
    is_draft: bool = None

    @field_validator("tags")
    @classmethod
    def check_tags(cls, v: list[str]) -> list[str]:
        return _normalize_tags(v)

    @field_validator("photo_data")
    @classmethod
    def check_photo(cls, v: str | None) -> str | None:
        return _validate_photo(v)


class EntryRead(RecordRead):
    title: str
    content: str
    content_html: str | None
    mood: str | None
    tags: list[str]
    photo_data: str | None
    is_private: bool
    is_draft: bool
    sentiment_label: str | None
    sentiment_score: float | None
