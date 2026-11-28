from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import (recipient,family,task)
from app.routers import assistant

app = FastAPI(title=settings.APP_NAME,version="1.0.0",description="Shared family caregiving application")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recipient.router)
app.include_router(family.router)
app.include_router(task.router)
app.include_router(assistant.router)


@app.get("/api/v1/health")
def health_check():
    return {
        "success": True,
        "message": "CareCircle API is running",
        "environment": settings.APP_ENV
    }