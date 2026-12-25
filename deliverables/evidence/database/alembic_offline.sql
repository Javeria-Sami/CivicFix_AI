BEGIN;

CREATE TABLE alembic_version (
    version_num VARCHAR(32) NOT NULL, 
    CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num)
);

-- Running upgrade  -> 0001_initial_schema

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE roles (
    id UUID NOT NULL, 
    slug VARCHAR(32) NOT NULL, 
    name VARCHAR(64) NOT NULL, 
    description TEXT, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_roles PRIMARY KEY (id), 
    CONSTRAINT uq_roles_slug UNIQUE (slug)
);

CREATE UNIQUE INDEX ix_roles_slug ON roles (slug);

CREATE TABLE users (
    id UUID NOT NULL, 
    role_id UUID NOT NULL, 
    full_name VARCHAR(120) NOT NULL, 
    email VARCHAR(255) NOT NULL, 
    password_hash VARCHAR(255) NOT NULL, 
    is_active BOOLEAN NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_users PRIMARY KEY (id), 
    CONSTRAINT fk_users_role_id_roles FOREIGN KEY(role_id) REFERENCES roles (id), 
    CONSTRAINT uq_users_email UNIQUE (email)
);

CREATE UNIQUE INDEX ix_users_email ON users (email);

CREATE INDEX ix_users_role_id ON users (role_id);

CREATE TABLE complaint_categories (
    id UUID NOT NULL, 
    slug VARCHAR(64) NOT NULL, 
    name VARCHAR(100) NOT NULL, 
    description TEXT, 
    default_priority_weight INTEGER NOT NULL, 
    is_active BOOLEAN NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_complaint_categories PRIMARY KEY (id), 
    CONSTRAINT uq_complaint_categories_slug UNIQUE (slug)
);

CREATE UNIQUE INDEX ix_complaint_categories_slug ON complaint_categories (slug);

CREATE TABLE complaints (
    id UUID NOT NULL, 
    tracking_code VARCHAR(24) NOT NULL, 
    reporter_id UUID NOT NULL, 
    category_id UUID NOT NULL, 
    title VARCHAR(160), 
    description TEXT NOT NULL, 
    address_text VARCHAR(255), 
    latitude FLOAT NOT NULL, 
    longitude FLOAT NOT NULL, 
    location_geog geography(POINT,4326) NOT NULL, 
    status VARCHAR(32) NOT NULL, 
    priority VARCHAR(16) NOT NULL, 
    priority_overridden BOOLEAN NOT NULL, 
    ai_status VARCHAR(24) NOT NULL, 
    deleted_at TIMESTAMP WITH TIME ZONE, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_complaints PRIMARY KEY (id), 
    CONSTRAINT fk_complaints_category_id_complaint_categories FOREIGN KEY(category_id) REFERENCES complaint_categories (id), 
    CONSTRAINT fk_complaints_reporter_id_users FOREIGN KEY(reporter_id) REFERENCES users (id), 
    CONSTRAINT uq_complaints_tracking_code UNIQUE (tracking_code)
);

CREATE INDEX idx_complaints_location_geog ON complaints USING gist (location_geog);

CREATE UNIQUE INDEX ix_complaints_tracking_code ON complaints (tracking_code);

CREATE INDEX ix_complaints_reporter_id ON complaints (reporter_id);

CREATE INDEX ix_complaints_category_id ON complaints (category_id);

CREATE INDEX ix_complaints_status ON complaints (status);

CREATE INDEX ix_complaints_priority ON complaints (priority);

CREATE INDEX ix_complaints_location_geog ON complaints USING gist (location_geog);

CREATE TABLE complaint_images (
    id UUID NOT NULL, 
    complaint_id UUID NOT NULL, 
    storage_key VARCHAR(512) NOT NULL, 
    original_filename VARCHAR(255), 
    content_type VARCHAR(64) NOT NULL, 
    file_size_bytes INTEGER NOT NULL, 
    sha256_hash VARCHAR(64), 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_complaint_images PRIMARY KEY (id), 
    CONSTRAINT fk_complaint_images_complaint_id_complaints FOREIGN KEY(complaint_id) REFERENCES complaints (id) ON DELETE CASCADE
);

CREATE INDEX ix_complaint_images_complaint_id ON complaint_images (complaint_id);

CREATE TABLE ai_analyses (
    id UUID NOT NULL, 
    complaint_id UUID NOT NULL, 
    version INTEGER NOT NULL, 
    is_latest BOOLEAN NOT NULL, 
    model_name VARCHAR(64) NOT NULL, 
    suggested_category_slug VARCHAR(64), 
    subcategory VARCHAR(100), 
    summary TEXT, 
    image_evidence TEXT, 
    confidence FLOAT, 
    needs_human_review BOOLEAN NOT NULL, 
    recommended_priority VARCHAR(16), 
    priority_score FLOAT, 
    priority_rationale JSON, 
    embedding_vector JSON, 
    raw_status VARCHAR(24) NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_ai_analyses PRIMARY KEY (id), 
    CONSTRAINT fk_ai_analyses_complaint_id_complaints FOREIGN KEY(complaint_id) REFERENCES complaints (id) ON DELETE CASCADE
);

CREATE INDEX ix_ai_analyses_complaint_latest ON ai_analyses (complaint_id, is_latest);

CREATE TABLE duplicate_matches (
    id UUID NOT NULL, 
    complaint_id UUID NOT NULL, 
    candidate_complaint_id UUID NOT NULL, 
    distance_meters FLOAT NOT NULL, 
    text_similarity FLOAT NOT NULL, 
    combined_score FLOAT NOT NULL, 
    match_level VARCHAR(24) NOT NULL, 
    review_status VARCHAR(24) NOT NULL, 
    reviewed_by UUID, 
    reviewed_at TIMESTAMP WITH TIME ZONE, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_duplicate_matches PRIMARY KEY (id), 
    CONSTRAINT ck_duplicate_matches_ck_duplicate_matches_distinct_complaints CHECK (complaint_id <> candidate_complaint_id), 
    CONSTRAINT fk_duplicate_matches_candidate_complaint_id_complaints FOREIGN KEY(candidate_complaint_id) REFERENCES complaints (id) ON DELETE CASCADE, 
    CONSTRAINT fk_duplicate_matches_complaint_id_complaints FOREIGN KEY(complaint_id) REFERENCES complaints (id) ON DELETE CASCADE, 
    CONSTRAINT fk_duplicate_matches_reviewed_by_users FOREIGN KEY(reviewed_by) REFERENCES users (id), 
    CONSTRAINT uq_duplicate_pair UNIQUE (complaint_id, candidate_complaint_id)
);

CREATE TABLE complaint_assignments (
    id UUID NOT NULL, 
    complaint_id UUID NOT NULL, 
    assigned_to UUID NOT NULL, 
    assigned_by UUID NOT NULL, 
    team_name VARCHAR(100), 
    notes TEXT, 
    is_active BOOLEAN NOT NULL, 
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    unassigned_at TIMESTAMP WITH TIME ZONE, 
    CONSTRAINT pk_complaint_assignments PRIMARY KEY (id), 
    CONSTRAINT fk_complaint_assignments_assigned_by_users FOREIGN KEY(assigned_by) REFERENCES users (id), 
    CONSTRAINT fk_complaint_assignments_assigned_to_users FOREIGN KEY(assigned_to) REFERENCES users (id), 
    CONSTRAINT fk_complaint_assignments_complaint_id_complaints FOREIGN KEY(complaint_id) REFERENCES complaints (id) ON DELETE CASCADE
);

CREATE INDEX ix_assignments_complaint_active ON complaint_assignments (complaint_id, is_active);

CREATE INDEX ix_complaint_assignments_assigned_to ON complaint_assignments (assigned_to);

CREATE TABLE complaint_status_history (
    id UUID NOT NULL, 
    complaint_id UUID NOT NULL, 
    previous_status VARCHAR(32), 
    new_status VARCHAR(32) NOT NULL, 
    changed_by UUID NOT NULL, 
    note TEXT, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_complaint_status_history PRIMARY KEY (id), 
    CONSTRAINT fk_complaint_status_history_changed_by_users FOREIGN KEY(changed_by) REFERENCES users (id), 
    CONSTRAINT fk_complaint_status_history_complaint_id_complaints FOREIGN KEY(complaint_id) REFERENCES complaints (id) ON DELETE CASCADE
);

CREATE INDEX ix_status_history_complaint_created ON complaint_status_history (complaint_id, created_at);

CREATE TABLE resolution_evidence (
    id UUID NOT NULL, 
    complaint_id UUID NOT NULL, 
    uploaded_by UUID NOT NULL, 
    storage_key VARCHAR(512), 
    content_type VARCHAR(64), 
    note TEXT NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_resolution_evidence PRIMARY KEY (id), 
    CONSTRAINT fk_resolution_evidence_complaint_id_complaints FOREIGN KEY(complaint_id) REFERENCES complaints (id) ON DELETE CASCADE, 
    CONSTRAINT fk_resolution_evidence_uploaded_by_users FOREIGN KEY(uploaded_by) REFERENCES users (id)
);

CREATE INDEX ix_resolution_evidence_complaint_id ON resolution_evidence (complaint_id);

CREATE TABLE notifications (
    id UUID NOT NULL, 
    user_id UUID NOT NULL, 
    complaint_id UUID, 
    title VARCHAR(160) NOT NULL, 
    message TEXT NOT NULL, 
    is_read BOOLEAN NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    CONSTRAINT pk_notifications PRIMARY KEY (id), 
    CONSTRAINT fk_notifications_complaint_id_complaints FOREIGN KEY(complaint_id) REFERENCES complaints (id) ON DELETE SET NULL, 
    CONSTRAINT fk_notifications_user_id_users FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_notifications_user_read ON notifications (user_id, is_read);

INSERT INTO alembic_version (version_num) VALUES ('0001_initial_schema') RETURNING alembic_version.version_num;

-- Running upgrade 0001_initial_schema -> 0002_ai_analysis_metadata

ALTER TABLE ai_analyses ADD COLUMN classification_data JSON;

ALTER TABLE ai_analyses ADD COLUMN image_analysis_data JSON;

ALTER TABLE ai_analyses ADD COLUMN ruleset_version VARCHAR(32);

ALTER TABLE ai_analyses ADD COLUMN error_message VARCHAR(255);

UPDATE alembic_version SET version_num='0002_ai_analysis_metadata' WHERE alembic_version.version_num = '0001_initial_schema';

COMMIT;

