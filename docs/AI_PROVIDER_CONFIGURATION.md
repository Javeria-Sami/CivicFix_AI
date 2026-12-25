# CivicFix AI — AI Provider Configuration

**Version:** 1.0 (Phase 5)  
**Date:** 2026-12-25

---

## Environment Variables (Backend Only)
| Variable | Default | Purpose |
|---|---|---|
| `AI_ENABLED` | `false` | Master toggle for external Gemini API calls |
| `GEMINI_API_KEY` | `""` | Server-side Google Gemini API key (never expose to frontend) |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Multimodal classification & summarization model |
| `GEMINI_EMBEDDING_MODEL` | `text-embedding-004` | Text embedding model for semantic similarity |
| `AI_REQUEST_TIMEOUT_SECONDS` | `30` | Per-request timeout |
| `AI_MAX_RETRIES` | `2` | Bounded retry count on transient provider errors/timeouts |
| `AI_DUPLICATE_SIMILARITY_THRESHOLD` | `0.70` | Minimum cosine similarity for `possible` duplicate |
| `AI_DUPLICATE_SEARCH_RADIUS_METERS` | `250` | Spatial search radius in meters |

When `AI_ENABLED=false` or `GEMINI_API_KEY` is empty/`replace_me`, `is_gemini_configured` returns `False`, Gemini calls are skipped cleanly, deterministic priority scoring still runs, and `ai_status` is recorded as `unavailable`.
