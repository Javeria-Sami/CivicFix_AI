"""Add notification_type and read_at to notifications.

Revision ID: 0003_notifications_metadata
Revises: 0002_ai_analysis_metadata
Create Date: 2026-12-25
"""
from __future__ import annotations

from alembic import op
import sqlalchemy as sa

revision = "0003_notifications_metadata"
down_revision = "0002_ai_analysis_metadata"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "notifications",
        sa.Column("notification_type", sa.String(length=32), nullable=False, server_default="general"),
    )
    op.add_column("notifications", sa.Column("read_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("notifications", "read_at")
    op.drop_column("notifications", "notification_type")
