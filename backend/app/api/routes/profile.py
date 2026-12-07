from datetime import datetime, timezone

from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.schemas.dashboard import ProfileRead, ProfileUpdate
from app.services.profile import get_or_create_user_settings

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("", response_model=ProfileRead)
def read_profile(db: DbSession, user: CurrentUser) -> ProfileRead:
    settings_row = get_or_create_user_settings(db, user)
    return ProfileRead(
        id=user.id,
        email=user.email,
        display_name=settings_row.display_name,
        plan_label=settings_row.plan_label,
        theme=settings_row.theme,  # type: ignore[arg-type]
        daily_reminder=settings_row.daily_reminder,
        ai_enabled=settings_row.ai_enabled,
    )


@router.put("", response_model=ProfileRead)
def update_profile(payload: ProfileUpdate, db: DbSession, user: CurrentUser) -> ProfileRead:
    settings_row = get_or_create_user_settings(db, user)
    for key, value in payload.model_dump(exclude_unset=True).items():
        if isinstance(value, str):
            value = value.strip()
        setattr(settings_row, key, value)
    settings_row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(settings_row)
    return ProfileRead(
        id=user.id,
        email=user.email,
        display_name=settings_row.display_name,
        plan_label=settings_row.plan_label,
        theme=settings_row.theme,  # type: ignore[arg-type]
        daily_reminder=settings_row.daily_reminder,
        ai_enabled=settings_row.ai_enabled,
    )
