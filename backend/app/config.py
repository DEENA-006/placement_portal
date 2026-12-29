from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./campus360.db"
    SECRET_KEY: str = "campus360-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""

    # Email (SMTP) settings for real OTP verification
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""          # Set in .env: SMTP_USERNAME=yourapp@gmail.com
    SMTP_PASSWORD: str = ""          # Set in .env: SMTP_PASSWORD=your_app_password
    SMTP_FROM_NAME: str = "Campus360"
    SMTP_FROM_EMAIL: str = ""        # Defaults to SMTP_USERNAME if blank
    EMAIL_ENABLED: bool = False      # Set True in .env once SMTP credentials are set

    # OTP settings
    OTP_EXPIRE_MINUTES: int = 10

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
