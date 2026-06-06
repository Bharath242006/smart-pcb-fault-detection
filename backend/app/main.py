"""
Smart PCB Fault Detection System - FastAPI Application Entry Point
Intelligent Multi-Agent PCB Fault Detection and Analysis Platform
"""

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api import analytics, auth, detect, history, inspections, reports, upload
from app.config import get_settings
from app.database.session import init_db

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    description="Smart PCB Fault Detection System — Intelligent Multi-Agent PCB Fault Detection and Analysis Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routes
app.include_router(auth.router)
app.include_router(upload.router)
app.include_router(detect.router)
app.include_router(inspections.router)
app.include_router(analytics.router)
app.include_router(reports.router)
app.include_router(history.router)

# Static file serving for uploads and reports
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
Path(settings.reports_dir).mkdir(parents=True, exist_ok=True)
annotated_dir = Path(settings.upload_dir) / "annotated"
annotated_dir.mkdir(parents=True, exist_ok=True)

app.mount("/static/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")
app.mount("/static/reports", StaticFiles(directory=settings.reports_dir), name="reports")


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/")
def root():
    return {
        "app": settings.app_name,
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
