"""Database session and engine configuration."""

import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config import get_settings

settings = get_settings()

if settings.use_sqlite:
    db_path = Path(settings.sqlite_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    database_url = f"sqlite:///{db_path.resolve()}"
    connect_args = {"check_same_thread": False}
else:
    database_url = settings.database_url
    connect_args = {}

engine = create_engine(database_url, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """Yield a database session for dependency injection."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables and seed default admin if needed."""
    from app.models import agent_log, defect, inspection, pcb_image, report, user  # noqa: F401

    Base.metadata.create_all(bind=engine)
    _seed_default_users()


def _seed_default_users():
    from app.models.user import User
    from app.services.auth_service import hash_password

    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            admin = User(
                name="System Admin",
                email="admin@pcbsentinel.ai",
                password_hash=hash_password("admin123"),
                role="admin",
            )
            inspector = User(
                name="Demo Inspector",
                email="inspector@pcbsentinel.ai",
                password_hash=hash_password("inspector123"),
                role="inspector",
            )
            db.add_all([admin, inspector])
            db.commit()
    finally:
        db.close()
