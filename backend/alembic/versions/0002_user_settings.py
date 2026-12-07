"""Add user_settings table for profile and UI preferences."""

from typing import Sequence

from alembic import op
import sqlalchemy as sa

revision: str = "0002_user_settings"
down_revision: str | None = "0001_initial"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "user_settings",
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("display_name", sa.String(100), nullable=False),
        sa.Column("plan_label", sa.String(50), nullable=False, server_default="Personal Journal"),
        sa.Column("theme", sa.String(20), nullable=False, server_default="light"),
        sa.Column("daily_reminder", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("ai_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("user_settings")
