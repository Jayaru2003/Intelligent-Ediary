import logging

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.api.deps import DbSession
from app.core.security import (
    create_access_token,
    create_reset_token,
    decode_reset_token,
    hash_password,
    verify_password,
)
from app.models import User
from app.core.config import settings
from app.schemas.auth import (
    Credentials,
    ForgotPasswordRequest,
    LoginRequest,
    MessageRead,
    ResetPasswordRequest,
    TokenRead,
    UserRead,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(payload: Credentials, db: DbSession) -> User:
    email = str(payload.email).lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(email=email, hashed_password=hash_password(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=TokenRead)
def login(payload: LoginRequest, db: DbSession) -> TokenRead:
    email = str(payload.email).lower()
    user = db.scalar(select(User).where(User.email == email))
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password", headers={"WWW-Authenticate": "Bearer"})
    return TokenRead(access_token=create_access_token(user.id, remember_me=payload.remember_me), user=user)


@router.post("/forgot-password", response_model=MessageRead)
def forgot_password(payload: ForgotPasswordRequest, db: DbSession) -> MessageRead:
    """Always answers the same way so account existence is not revealed.

    No mail server is configured yet, so the reset link is written to the server log.
    """
    email = str(payload.email).lower()
    user = db.scalar(select(User).where(User.email == email))
    if user is not None:
        token = create_reset_token(user.id, user.hashed_password)
        logger.warning("Password reset link for %s: %s/reset-password?token=%s", email, settings.frontend_url, token)
    return MessageRead(message="If that email has an account, a reset link is on its way.")


@router.post("/reset-password", response_model=MessageRead)
def reset_password(payload: ResetPasswordRequest, db: DbSession) -> MessageRead:
    invalid = HTTPException(status_code=400, detail="This reset link is invalid or has expired")
    claims = decode_reset_token(payload.token)
    if claims is None:
        raise invalid
    user = db.get(User, claims.get("sub"))
    if user is None or user.hashed_password[-12:] != claims.get("fp"):
        raise invalid
    user.hashed_password = hash_password(payload.password)
    db.commit()
    return MessageRead(message="Password updated. You can sign in now.")
