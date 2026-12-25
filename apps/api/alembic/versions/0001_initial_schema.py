"""Initial CivicFix AI schema with PostGIS support.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-25
"""
from __future__ import annotations

from alembic import op
import sqlalchemy as sa
from geoalchemy2 import Geography

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    is_pg = bind.dialect.name == "postgresql"
    if is_pg:
        op.execute("CREATE EXTENSION IF NOT EXISTS postgis")

    op.create_table(
        "roles",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("slug", sa.String(length=32), nullable=False),
        sa.Column("name", sa.String(length=64), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_roles"),
        sa.UniqueConstraint("slug", name="uq_roles_slug"),
    )
    op.create_index("ix_roles_slug", "roles", ["slug"], unique=True)

    op.create_table(
        "users",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("role_id", sa.UUID(), nullable=False),
        sa.Column("full_name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["role_id"], ["roles.id"], name="fk_users_role_id_roles"),
        sa.PrimaryKeyConstraint("id", name="pk_users"),
        sa.UniqueConstraint("email", name="uq_users_email"),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_index("ix_users_role_id", "users", ["role_id"], unique=False)

    op.create_table(
        "complaint_categories",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("slug", sa.String(length=64), nullable=False),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("default_priority_weight", sa.Integer(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_complaint_categories"),
        sa.UniqueConstraint("slug", name="uq_complaint_categories_slug"),
    )
    op.create_index("ix_complaint_categories_slug", "complaint_categories", ["slug"], unique=True)

    geog_type = Geography(geometry_type="POINT", srid=4326, spatial_index=False) if is_pg else sa.Text()
    op.create_table(
        "complaints",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("tracking_code", sa.String(length=24), nullable=False),
        sa.Column("reporter_id", sa.UUID(), nullable=False),
        sa.Column("category_id", sa.UUID(), nullable=False),
        sa.Column("title", sa.String(length=160), nullable=True),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("address_text", sa.String(length=255), nullable=True),
        sa.Column("latitude", sa.Float(), nullable=False),
        sa.Column("longitude", sa.Float(), nullable=False),
        sa.Column("location_geog", geog_type, nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("priority", sa.String(length=16), nullable=False),
        sa.Column("priority_overridden", sa.Boolean(), nullable=False),
        sa.Column("ai_status", sa.String(length=24), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["category_id"], ["complaint_categories.id"], name="fk_complaints_category_id_complaint_categories"),
        sa.ForeignKeyConstraint(["reporter_id"], ["users.id"], name="fk_complaints_reporter_id_users"),
        sa.PrimaryKeyConstraint("id", name="pk_complaints"),
        sa.UniqueConstraint("tracking_code", name="uq_complaints_tracking_code"),
    )
    op.create_index("ix_complaints_tracking_code", "complaints", ["tracking_code"], unique=True)
    op.create_index("ix_complaints_reporter_id", "complaints", ["reporter_id"], unique=False)
    op.create_index("ix_complaints_category_id", "complaints", ["category_id"], unique=False)
    op.create_index("ix_complaints_status", "complaints", ["status"], unique=False)
    op.create_index("ix_complaints_priority", "complaints", ["priority"], unique=False)
    if is_pg:
        op.create_index("ix_complaints_location_geog", "complaints", ["location_geog"], postgresql_using="gist")

    op.create_table(
        "complaint_images",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("complaint_id", sa.UUID(), nullable=False),
        sa.Column("storage_key", sa.String(length=512), nullable=False),
        sa.Column("original_filename", sa.String(length=255), nullable=True),
        sa.Column("content_type", sa.String(length=64), nullable=False),
        sa.Column("file_size_bytes", sa.Integer(), nullable=False),
        sa.Column("sha256_hash", sa.String(length=64), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["complaint_id"], ["complaints.id"], name="fk_complaint_images_complaint_id_complaints", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_complaint_images"),
    )
    op.create_index("ix_complaint_images_complaint_id", "complaint_images", ["complaint_id"], unique=False)

    op.create_table(
        "ai_analyses",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("complaint_id", sa.UUID(), nullable=False),
        sa.Column("version", sa.Integer(), nullable=False),
        sa.Column("is_latest", sa.Boolean(), nullable=False),
        sa.Column("model_name", sa.String(length=64), nullable=False),
        sa.Column("suggested_category_slug", sa.String(length=64), nullable=True),
        sa.Column("subcategory", sa.String(length=100), nullable=True),
        sa.Column("summary", sa.Text(), nullable=True),
        sa.Column("image_evidence", sa.Text(), nullable=True),
        sa.Column("confidence", sa.Float(), nullable=True),
        sa.Column("needs_human_review", sa.Boolean(), nullable=False),
        sa.Column("recommended_priority", sa.String(length=16), nullable=True),
        sa.Column("priority_score", sa.Float(), nullable=True),
        sa.Column("priority_rationale", sa.JSON(), nullable=True),
        sa.Column("embedding_vector", sa.JSON(), nullable=True),
        sa.Column("raw_status", sa.String(length=24), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["complaint_id"], ["complaints.id"], name="fk_ai_analyses_complaint_id_complaints", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_ai_analyses"),
    )
    op.create_index("ix_ai_analyses_complaint_latest", "ai_analyses", ["complaint_id", "is_latest"], unique=False)

    op.create_table(
        "duplicate_matches",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("complaint_id", sa.UUID(), nullable=False),
        sa.Column("candidate_complaint_id", sa.UUID(), nullable=False),
        sa.Column("distance_meters", sa.Float(), nullable=False),
        sa.Column("text_similarity", sa.Float(), nullable=False),
        sa.Column("combined_score", sa.Float(), nullable=False),
        sa.Column("match_level", sa.String(length=24), nullable=False),
        sa.Column("review_status", sa.String(length=24), nullable=False),
        sa.Column("reviewed_by", sa.UUID(), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("complaint_id <> candidate_complaint_id", name="ck_duplicate_matches_distinct_complaints"),
        sa.ForeignKeyConstraint(["candidate_complaint_id"], ["complaints.id"], name="fk_duplicate_matches_candidate_complaint_id_complaints", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["complaint_id"], ["complaints.id"], name="fk_duplicate_matches_complaint_id_complaints", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["reviewed_by"], ["users.id"], name="fk_duplicate_matches_reviewed_by_users"),
        sa.PrimaryKeyConstraint("id", name="pk_duplicate_matches"),
        sa.UniqueConstraint("complaint_id", "candidate_complaint_id", name="uq_duplicate_pair"),
    )

    op.create_table(
        "complaint_assignments",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("complaint_id", sa.UUID(), nullable=False),
        sa.Column("assigned_to", sa.UUID(), nullable=False),
        sa.Column("assigned_by", sa.UUID(), nullable=False),
        sa.Column("team_name", sa.String(length=100), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("assigned_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("unassigned_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["assigned_by"], ["users.id"], name="fk_complaint_assignments_assigned_by_users"),
        sa.ForeignKeyConstraint(["assigned_to"], ["users.id"], name="fk_complaint_assignments_assigned_to_users"),
        sa.ForeignKeyConstraint(["complaint_id"], ["complaints.id"], name="fk_complaint_assignments_complaint_id_complaints", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_complaint_assignments"),
    )
    op.create_index("ix_assignments_complaint_active", "complaint_assignments", ["complaint_id", "is_active"], unique=False)
    op.create_index("ix_complaint_assignments_assigned_to", "complaint_assignments", ["assigned_to"], unique=False)

    op.create_table(
        "complaint_status_history",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("complaint_id", sa.UUID(), nullable=False),
        sa.Column("previous_status", sa.String(length=32), nullable=True),
        sa.Column("new_status", sa.String(length=32), nullable=False),
        sa.Column("changed_by", sa.UUID(), nullable=False),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["changed_by"], ["users.id"], name="fk_complaint_status_history_changed_by_users"),
        sa.ForeignKeyConstraint(["complaint_id"], ["complaints.id"], name="fk_complaint_status_history_complaint_id_complaints", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_complaint_status_history"),
    )
    op.create_index("ix_status_history_complaint_created", "complaint_status_history", ["complaint_id", "created_at"], unique=False)

    op.create_table(
        "resolution_evidence",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("complaint_id", sa.UUID(), nullable=False),
        sa.Column("uploaded_by", sa.UUID(), nullable=False),
        sa.Column("storage_key", sa.String(length=512), nullable=True),
        sa.Column("content_type", sa.String(length=64), nullable=True),
        sa.Column("note", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["complaint_id"], ["complaints.id"], name="fk_resolution_evidence_complaint_id_complaints", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["uploaded_by"], ["users.id"], name="fk_resolution_evidence_uploaded_by_users"),
        sa.PrimaryKeyConstraint("id", name="pk_resolution_evidence"),
    )
    op.create_index("ix_resolution_evidence_complaint_id", "resolution_evidence", ["complaint_id"], unique=False)

    op.create_table(
        "notifications",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("user_id", sa.UUID(), nullable=False),
        sa.Column("complaint_id", sa.UUID(), nullable=True),
        sa.Column("title", sa.String(length=160), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("is_read", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["complaint_id"], ["complaints.id"], name="fk_notifications_complaint_id_complaints", ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name="fk_notifications_user_id_users", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_notifications"),
    )
    op.create_index("ix_notifications_user_read", "notifications", ["user_id", "is_read"], unique=False)


def downgrade() -> None:
    op.drop_table("notifications")
    op.drop_table("resolution_evidence")
    op.drop_table("complaint_status_history")
    op.drop_table("complaint_assignments")
    op.drop_table("duplicate_matches")
    op.drop_table("ai_analyses")
    op.drop_table("complaint_images")
    op.drop_table("complaints")
    op.drop_table("complaint_categories")
    op.drop_table("users")
    op.drop_table("roles")
