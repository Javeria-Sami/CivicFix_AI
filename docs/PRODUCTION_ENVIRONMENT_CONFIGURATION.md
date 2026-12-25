# Production Environment Configuration

**Date:** 2026-12-25  
**Warning:** Never commit `.env` files or expose backend secrets in `VITE_*` frontend variables.

---

## 1. Backend Environment Variables (`apps/api`)
Exact variable names read by `apps/api/app/settings.py`:

```env
APP_ENV=production
LOG_LEVEL=INFO
DATABASE_URL=postgresql+psycopg://<user>:<password>@<host>:5432/<db>?sslmode=require
JWT_SECRET_KEY=<random-64-char-secret>
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=https://<your-vercel-app>.vercel.app

AI_ENABLED=true
GEMINI_API_KEY=<server-side-gemini-api-key>
GEMINI_MODEL=gemini-2.5-flash
GEMINI_EMBEDDING_MODEL=text-embedding-004
AI_REQUEST_TIMEOUT_SECONDS=30
AI_MAX_RETRIES=2
AI_DUPLICATE_SIMILARITY_THRESHOLD=0.70
AI_DUPLICATE_SEARCH_RADIUS_METERS=250

STORAGE_PROVIDER=supabase
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_STORAGE_BUCKET=civicfix-private
SUPABASE_SERVICE_ROLE_KEY=<supabase-service-role-key>
MAX_UPLOAD_MB=5
ALLOWED_IMAGE_TYPES=image/jpeg,image/png,image/webp
```

Note: `Settings._validate_production_secrets()` aborts startup if `APP_ENV=production` uses `dev-only` / short `JWT_SECRET_KEY` or `civicfix_dev` in `DATABASE_URL`.

## 2. Frontend Environment Variables (`apps/web`)
```env
VITE_API_BASE_URL=https://<your-render-api>.onrender.com/api/v1
```
