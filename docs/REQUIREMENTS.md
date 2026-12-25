# Software Requirements Specification (SRS)

## Functional requirements
- FR-01: Users can register and sign in.
- FR-02: Citizens can submit category, description, location and optional image.
- FR-03: System validates required fields and supported uploads.
- FR-04: System assigns a unique complaint reference.
- FR-05: AI can suggest a category and concise summary.
- FR-06: System can return possible duplicate candidates based on distance and semantic similarity.
- FR-07: System recommends priority and provides reasons.
- FR-08: Citizen can view complaint status and history.
- FR-09: Authorized officers can search, filter, review and assign complaints.
- FR-10: Authorized officers can update status and add resolution notes/evidence.
- FR-11: Users can view privacy-safe complaint markers on a map.
- FR-12: Dashboard can show counts by status/category/priority.

## Non-functional requirements
- NFR-01 Usability: plain language, short forms and clear feedback.
- NFR-02 Accessibility: keyboard operation, visible focus, labels, contrast and text status labels.
- NFR-03 Security: server-side secrets, role-based authorization and validated uploads.
- NFR-04 Privacy: collect only necessary data and protect precise/private locations.
- NFR-05 Reliability: graceful handling of AI/provider failures.
- NFR-06 Performance: paginate lists and avoid loading all reports at once.
- NFR-07 Maintainability: separate routes, services, schemas and persistence.

## Acceptance notes
AI classifications and priority are suggestions, not ground truth. Duplicate detection must present candidates for review.
