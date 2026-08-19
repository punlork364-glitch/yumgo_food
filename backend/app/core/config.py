import os
from pathlib import Path
from pydantic import Field, PostgresDsn, field_validator
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Core settings
    PROJECT_NAME: str = "YumGo Backend"
    API_V1_STR: str = "/api/v1"
    SERVER_HOST: str = "0.0.0.0"
    SERVER_PORT: int = 8000

    # Database
    DATABASE_URL: PostgresDsn = Field(..., env="DATABASE_URL")

    # JWT
    JWT_SECRET_KEY: str = Field(..., env="JWT_SECRET_KEY")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    CORS_ORIGINS: list[str] = Field(default_factory=lambda: ["http://localhost:3000", "http://localhost:5173", "http://localhost:5174"])

    # PayWay Credentials and configuration
    PAYWAY_MERCHANT_ID: str = Field("ec382910", env="PAYWAY_MERCHANT_ID")
    PAYWAY_API_KEY: str = Field("fake_key_123456", env="PAYWAY_API_KEY")
    PAYWAY_BASE_URL: str = Field("https://checkout-sandbox.payway.com.kh", env="PAYWAY_BASE_URL")
    PAYWAY_CHECKOUT_URL: str = Field("https://checkout-sandbox.payway.com.kh", env="PAYWAY_CHECKOUT_URL")
    PAYWAY_RETURN_URL: str = Field("http://localhost:5173/payment-return", env="PAYWAY_RETURN_URL")
    PAYWAY_CALLBACK_URL: str = Field("http://localhost:8000/api/v1/checkout/payway-callback", env="PAYWAY_CALLBACK_URL")
    PAYWAY_ENVIRONMENT: str = Field("sandbox", env="PAYWAY_ENVIRONMENT")

    @field_validator("PAYWAY_MERCHANT_ID", "PAYWAY_API_KEY", "PAYWAY_BASE_URL", "PAYWAY_CHECKOUT_URL", "PAYWAY_RETURN_URL", "PAYWAY_CALLBACK_URL", "PAYWAY_ENVIRONMENT", mode="before")
    @classmethod
    def sanitize_string(cls, v: str) -> str:
        if isinstance(v, str):
            return v.strip().strip("'\"").strip()
        return v

    class Config:
        case_sensitive = False
        extra = "ignore"
        env_file = ".env"
        env_file_encoding = "utf-8"

# Instantiate settings (used throughout the app)
settings = Settings()
