from datetime import datetime, timezone

from sqlalchemy.exc import OperationalError, ProgrammingError
from sqlalchemy.orm import Session

from app.models import User, UserSettings


def default_display_name(email: str) -> str:
    local = email.split("@", 1)[0]
    parts = [part for part in local.replace(".", " ").replace("_", " ").replace("-", " ").split() if part]
    if not parts:
        return "Friend"
    return " ".join(part.capitalize() for part in parts[:2])


def ensure_user_settings_table(db: Session) -> None:
    UserSettings.__table__.create(bind=db.get_bind(), checkfirst=True)


def get_or_create_user_settings(db: Session, user: User) -> UserSettings:
    try:
        settings_row = db.get(UserSettings, user.id)
    except (OperationalError, ProgrammingError):
        db.rollback()
        ensure_user_settings_table(db)
        settings_row = db.get(UserSettings, user.id)

    if settings_row is None:
        settings_row = UserSettings(
            user_id=user.id,
            display_name=default_display_name(user.email),
            plan_label="Personal Journal",
            theme="light",
            daily_reminder=True,
            ai_enabled=True,
            updated_at=datetime.now(timezone.utc),
        )
        db.add(settings_row)
        db.commit()
        db.refresh(settings_row)
    return settings_row
