"""Application configuration settings."""
from typing import List
from pydantic import BaseModel
try:
    from backend.core.constants import API_V1_STR, PROJECT_NAME
except ImportError:
    from core.constants import API_V1_STR, PROJECT_NAME


class Settings(BaseModel):
    """Global application settings."""
    projectName: str = PROJECT_NAME
    apiPrefix: str = API_V1_STR
    corsOrigins: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000"
    ]
    isDevelopment: bool = True


settings = Settings()
