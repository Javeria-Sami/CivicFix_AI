from fastapi import APIRouter
from app.api.v1.endpoints import ai, analytics, auth, categories, complaints, maps, notifications, users

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(categories.router)
api_router.include_router(complaints.router)
api_router.include_router(ai.router)
api_router.include_router(maps.router)
api_router.include_router(analytics.router)
api_router.include_router(notifications.router)
