"""Distinguish calendar events from tasks."""

from typing import Sequence

from alembic import op
import sqlalchemy as sa

revision: str = "0004_task_kind"
down_revision: str | None = "0003_diary_entry_rich_fields"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "tasks",
        sa.Column("kind", sa.String(length=20), nullable=False, server_default="task"),
    )


def downgrade() -> None:
    op.drop_column("tasks", "kind")
