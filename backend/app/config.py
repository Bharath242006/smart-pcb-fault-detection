"""Application configuration loaded from environment variables."""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Smart PCB Fault Detection System"
    app_env: str = "development"
    secret_key: str = "dev-secret-key-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    database_url: str = ""
    sqlite_path: str = "./pcb_sentinel.db"

    frontend_url: str = "http://localhost:5173"
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    upload_dir: str = "./uploads"
    reports_dir: str = "./reports"
    max_upload_size_mb: int = 10

    yolo_model_path: str = "./models/pcb_yolov8.pt"
    use_mock_detection: bool = True

    openai_api_key: str = ""

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    @property
    def use_sqlite(self) -> bool:
        return not self.database_url or self.database_url.startswith("sqlite")


@lru_cache
def get_settings() -> Settings:
    return Settings()
