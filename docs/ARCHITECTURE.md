# System Architecture

## Logical components
1. React web client: citizen and authority interfaces.
2. FastAPI: authentication, complaint APIs, validation and authorization.
3. PostgreSQL/PostGIS: users, complaints, coordinates, assignments and history.
4. Object storage: uploaded images.
5. AI service adapter: Gemini text/image understanding and structured response validation.
6. Similarity service: embeddings plus geographic distance and category checks.
7. Priority service: transparent rule-based score with explanation; staff can override.

## Data flow
Browser → FastAPI → validation → database/object storage → AI/similarity/priority services → stored analysis → citizen/authority UI.

## Reliability
If AI is unavailable, accept a valid complaint and mark AI analysis pending/failed; never lose the report because an optional AI call failed. Validate all model output against schemas.

## Security boundaries
AI keys and database credentials remain server-side. Enforce roles on every authority endpoint. Store uploads privately unless a deliberate privacy-safe public display is implemented.
