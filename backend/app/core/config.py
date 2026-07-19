import os
from pydantic import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "EcoRoute AI"
    API_V1_STR: str = "/api/v1"
    
    # API Keys (loaded from environment variables)
    OPENWEATHER_API_KEY: str = os.getenv("OPENWEATHER_API_KEY", "mock_key")
    MAPBOX_ACCESS_TOKEN: str = os.getenv("MAPBOX_ACCESS_TOKEN", "mock_key")
    
    # Database (SQLite for portability)
    DATABASE_URL: str = "sqlite:///./ecoroute.db"

    class Config:
        env_file = ".env"

settings = Settings()
