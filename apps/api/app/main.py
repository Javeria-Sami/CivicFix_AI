from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.router import api_router
from app.core.exceptions import register_exception_handlers
from app.core.logging import configure_logging
from app.db.session import check_db_health
from app.settings import settings

configure_logging()

_is_prod = settings.app_env.lower() == "production"

app = FastAPI(
    title="CivicFix AI API",
    version="0.2.0",
    description="Backend API for CivicFix AI Community Complaint Classification, Prioritization and Resolution Management.",
    docs_url=None if _is_prod else "/docs",
    redoc_url=None if _is_prod else "/redoc",
    openapi_url=None if _is_prod else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

register_exception_handlers(app)
app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["system"])
def health():
    db_ok, db_state = check_db_health()
    payload = {
        "status": "ok" if db_ok else "degraded",
        "service": "civicfix-api",
        "database": db_state,
    }
    if not db_ok:
        return JSONResponse(status_code=503, content=payload)
    return payload


@app.get("/api/v1", tags=["system"])
def api_root():
    return {"message": "CivicFix AI API v1", "version": "0.2.0", "docs": "/docs"}
