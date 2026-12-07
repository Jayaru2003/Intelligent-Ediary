from datetime import datetime, timezone
from typing import Any, Callable, TypeVar

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase

from app.api.deps import CurrentUser, DbSession

ModelT = TypeVar("ModelT", bound=DeclarativeBase)


def build_crud_router(
    model: type[ModelT],
    create_schema: type[BaseModel],
    update_schema: type[BaseModel],
    read_schema: type[BaseModel],
    path: str,
    tag: str,
    on_before_save: Callable[[ModelT], None] | None = None,
) -> APIRouter:
    router = APIRouter(prefix=f"/{path}", tags=[tag])

    @router.get("", response_model=list[read_schema])  # type: ignore[valid-type]
    def list_records(db: DbSession, user: CurrentUser) -> list[ModelT]:
        return list(db.scalars(select(model).where(model.user_id == user.id, model.is_deleted.is_(False)).order_by(model.created_at.desc())).all())

    @router.post("", response_model=read_schema, status_code=status.HTTP_201_CREATED)  # type: ignore[valid-type]
    def create_record(payload: create_schema, db: DbSession, user: CurrentUser):  # type: ignore[valid-type]
        values: dict[str, Any] = payload.model_dump(exclude={"id"})
        client_id = getattr(payload, "id", None)
        record_id = str(client_id) if client_id is not None else None
        existing = db.scalar(select(model).where(model.id == record_id, model.user_id == user.id)) if record_id else None
        if existing is not None:
            return existing
        record = model(id=record_id, user_id=user.id, **values)
        if on_before_save is not None:
            on_before_save(record)
        db.add(record)
        try:
            db.commit()
        except IntegrityError as exc:
            db.rollback()
            if record_id:
                raise HTTPException(status_code=409, detail="Record ID is already in use") from exc
            raise
        db.refresh(record)
        return record

    @router.get("/{record_id}", response_model=read_schema)  # type: ignore[valid-type]
    def read_record(record_id: str, db: DbSession, user: CurrentUser):
        record = db.scalar(select(model).where(model.id == record_id, model.user_id == user.id, model.is_deleted.is_(False)))
        if record is None:
            raise HTTPException(status_code=404, detail="Record not found")
        return record

    @router.put("/{record_id}", response_model=read_schema)  # type: ignore[valid-type]
    def update_record(record_id: str, payload: update_schema, db: DbSession, user: CurrentUser):  # type: ignore[valid-type]
        record = db.scalar(select(model).where(model.id == record_id, model.user_id == user.id, model.is_deleted.is_(False)))
        if record is None:
            raise HTTPException(status_code=404, detail="Record not found")
        for key, value in payload.model_dump(exclude_unset=True).items():
            setattr(record, key, value)
        if on_before_save is not None:
            on_before_save(record)
        record.version += 1
        record.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(record)
        return record

    @router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
    def delete_record(record_id: str, db: DbSession, user: CurrentUser) -> None:
        record = db.scalar(select(model).where(model.id == record_id, model.user_id == user.id, model.is_deleted.is_(False)))
        if record is None:
            raise HTTPException(status_code=404, detail="Record not found")
        record.is_deleted = True
        record.version += 1
        record.updated_at = datetime.now(timezone.utc)
        db.commit()

    return router
