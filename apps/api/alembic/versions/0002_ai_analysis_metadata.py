"""Add AI metadata columns to ai_analyses.

Revision ID: 0002_ai_analysis_metadata
Revises: 0001_initial_schema
Create Date: 2026-12-25
"""
from __future__ import annotations

from alembic import op
import sqlalchemy as sa

revision = "0002_ai_analysis_metadata"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("ai_analyses", sa.Column("classification_data", sa.JSON(), nullable=True))
    op.add_column("ai_analyses", sa.Column("image_analysis_data", sa.JSON(), nullable=True))
    op.add_column("ai_analyses", sa.Column("ruleset_version", sa.String(length=32), nullable=True))
    op.add_column("ai_analyses", sa.Column("error_message", sa.String(length=255), nullable=True))


def downgrade() -> None:
    op.drop_column("ai_analyses", "error_message")
    op.drop_column("ai_analyses", "ruleset_version")
    op.drop_column("ai_analyses", "image_analysis_data")
    op.drop_column("ai_analyses", "classification_data")
