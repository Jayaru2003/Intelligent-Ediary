from datetime import datetime, timedelta, timezone
from typing import Any

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

ALGORITHM = "HS256"
password_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return password_context.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return password_context.verify(password, password_hash)


def create_access_token(subject: str, remember_me: bool = False) -> str:
    minutes = settings.remember_me_expire_minutes if remember_me else settings.access_token_expire_minutes
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=minutes)
    return jwt.encode({"sub": subject, "exp": expires_at}, settings.secret_key, algorithm=ALGORITHM)


def decode_access_token(token: str) -> dict[str, Any] | None:
    try:
        return jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
    except JWTError:
        return None


RESET_PURPOSE = "password-reset"


def create_reset_token(user_id: str, password_hash: str) -> str:
    """Short-lived token bound to the current password hash, so it works only once."""
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.reset_token_expire_minutes)
    return jwt.encode(
        {"sub": user_id, "exp": expires_at, "purpose": RESET_PURPOSE, "fp": password_hash[-12:]},
        settings.secret_key,
        algorithm=ALGORITHM,
    )


def decode_reset_token(token: str) -> dict[str, Any] | None:
    payload = decode_access_token(token)
    if payload is None or payload.get("purpose") != RESET_PURPOSE:
        return None
    return payload
