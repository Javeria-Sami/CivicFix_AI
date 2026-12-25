# Initial Data Model

## Entities
- User(id, name, email, password_hash, role, created_at)
- Complaint(id, tracking_code, reporter_id, category_id, description, location, status, priority, created_at, updated_at)
- ComplaintImage(id, complaint_id, storage_key, content_type, created_at)
- Category(id, name, description)
- AIAnalysis(id, complaint_id, model, suggested_category, summary, confidence, priority_score, rationale, created_at)
- DuplicateMatch(id, complaint_id, candidate_complaint_id, similarity_score, distance_meters, review_status)
- Assignment(id, complaint_id, officer_id, team_name, assigned_at)
- StatusHistory(id, complaint_id, changed_by, old_status, new_status, note, created_at)
- ResolutionEvidence(id, complaint_id, storage_key, note, uploaded_by, created_at)

Use UUID primary keys, timestamps, foreign keys and indexes. Add PostGIS geometry/geography for coordinates when the extension is enabled. Do not expose reporter contact details through public map endpoints.
