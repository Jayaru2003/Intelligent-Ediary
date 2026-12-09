"""Add rich diary entry fields: content_html, mood, tags, photo_data, is_private, is_draft."""

from typing import Sequence

from alembic import op
import sqlalchemy as sa

revision: str = "0003_diary_entry_rich_fields"
down_revision: str | None = "0002_user_settings"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("diary_entries", sa.Column("content_html", sa.Text(), nullable=True))
    op.add_column("diary_entries", sa.Column("mood", sa.String(32), nullable=True))
    op.add_column("diary_entries", sa.Column("tags", sa.JSON(), nullable=False, server_default="[]"))
    op.add_column("diary_entries", sa.Column("photo_data", sa.Text(), nullable=True))
    op.add_column(
        "diary_entries",
        sa.Column("is_private", sa.Boolean(), nullable=False, server_default=sa.true()),
    )
    op.add_column(
        "diary_entries",
        sa.Column("is_draft", sa.Boolean(), nullable=False, server_default=sa.false()),
    )


def downgrade() -> None:
    op.drop_column("diary_entries", "is_draft")
    op.drop_column("diary_entries", "is_private")
    op.drop_column("diary_entries", "photo_data")
    op.drop_column("diary_entries", "tags")
    op.drop_column("diary_entries", "mood")
    op.drop_column("diary_entries", "content_html")
