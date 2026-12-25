from functools import lru_cache
from typing import List
from urllib.parse import parse_qs, urlparse
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

DEV_FALLBACK_SECRET = "lifesync-dev-only-secret-key-do-not-use-in-production-9f8e7d6c5b4a"
PLACEHOLDER_SECRETS = {
    "",
    DEV_FALLBACK_SECRET,
    "change-me-to-a-long-random-secret-key-in-production",
    "secret",
    "changeme",
}


def normalize_database_url(url: str) -> str:
    """
    Normalize PostgreSQL URLs (Neon / Render) for SQLAlchemy + psycopg v3,
    while preserving SQLite URLs for local development and tests.
    """
    cleaned = url.strip()
    if cleaned.startswith("postgres://"):
        return "postgresql+psycopg://" + cleaned[len("postgres://"):]
    if cleaned.startswith("postgresql://"):
        return "postgresql+psycopg://" + cleaned[len("postgresql://"):]
    return cleaned


class Settings(BaseSettings):
    """Application settings loaded from environment variables or defaults."""

    APP_NAME: str = "LifeSync AI"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = False

    DATABASE_URL: str = "sqlite:///./lifesync.db"

    # Override SECRET_KEY via environment variable in production deployments.
    SECRET_KEY: str = DEV_FALLBACK_SECRET
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173"

    # Optional external LLM key; local engine is always available as free fallback.
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @model_validator(mode="after")
    def validate_production_security(self) -> "Settings":
        env = self.ENVIRONMENT.strip().lower()
        if env == "production":
            if self.SECRET_KEY.strip() in PLACEHOLDER_SECRETS or len(self.SECRET_KEY.strip()) < 32:
                raise ValueError(
                    "In production (ENVIRONMENT=production), SECRET_KEY must be set to a "
                    "random string of at least 32 characters."
                )
            if self.DEBUG:
                raise ValueError("In production, DEBUG must be false.")

            database_url = self.DATABASE_URL.strip()
            parsed_database = urlparse(database_url)
            if parsed_database.scheme not in ("postgresql", "postgresql+psycopg"):
                raise ValueError(
                    "In production, DATABASE_URL must use PostgreSQL (Neon is recommended)."
                )
            ssl_mode = parse_qs(parsed_database.query).get("sslmode", [""])[0].lower()
            if ssl_mode not in ("require", "verify-full"):
                raise ValueError(
                    "In production, DATABASE_URL must include sslmode=require or sslmode=verify-full."
                )

            origins = self.cors_origins_list
            if not origins:
                raise ValueError("In production, CORS_ORIGINS must include the public frontend origin.")
            for origin in origins:
                parsed_origin = urlparse(origin)
                if (
                    parsed_origin.scheme != "https"
                    or not parsed_origin.netloc
                    or parsed_origin.path
                    or parsed_origin.params
                    or parsed_origin.query
                    or parsed_origin.fragment
                ):
                    raise ValueError(
                        "In production, CORS_ORIGINS entries must be HTTPS origins without paths."
                    )
        return self

    @property
    def normalized_database_url(self) -> str:
        return normalize_database_url(self.DATABASE_URL)

    @property
    def is_sqlite(self) -> bool:
        return self.normalized_database_url.startswith("sqlite")

    @property
    def cors_origins_list(self) -> List[str]:
        origins: List[str] = []
        for origin in self.CORS_ORIGINS.split(","):
            cleaned = origin.strip().rstrip("/")
            if cleaned:
                origins.append(cleaned)
        return origins


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
