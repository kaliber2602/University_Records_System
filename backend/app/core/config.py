from typing import List
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL


class Settings(BaseSettings):
    PROJECT_NAME: str = "University Records System"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = Field(..., min_length=32)
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    # Database (least-privilege application account supplied via environment/.env)
    POSTGRES_SERVER: str = "localhost"
    POSTGRES_USER: str = Field(..., min_length=1)
    POSTGRES_PASSWORD: str = Field(..., min_length=1)
    POSTGRES_DB: str = "university_records"
    POSTGRES_PORT: int = 5432

    @field_validator("SECRET_KEY", "POSTGRES_PASSWORD")
    @classmethod
    def reject_placeholder_secrets(cls, value: str, info) -> str:
        lowered = value.strip().lower()
        if not lowered or lowered.startswith("change_me") or lowered in {
            "postgres",
            "password",
            "secret",
            "changeme",
        }:
            raise ValueError(
                f"{info.field_name} must be set to a secure non-default value via environment or .env"
            )
        return value

    @field_validator("POSTGRES_USER")
    @classmethod
    def reject_default_superuser(cls, value: str) -> str:
        if value.strip().lower() == "postgres":
            raise ValueError(
                "POSTGRES_USER must be a least-privilege application account, not the default 'postgres' superuser"
            )
        return value

    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        return URL.create(
            drivername="postgresql+asyncpg",
            username=self.POSTGRES_USER,
            password=self.POSTGRES_PASSWORD,
            host=self.POSTGRES_SERVER,
            port=self.POSTGRES_PORT,
            database=self.POSTGRES_DB,
        ).render_as_string(hide_password=False)

    # Redis
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379

    @property
    def REDIS_URL(self) -> str:
        return f"redis://{self.REDIS_HOST}:{self.REDIS_PORT}/0"

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env", "../../.env"),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
