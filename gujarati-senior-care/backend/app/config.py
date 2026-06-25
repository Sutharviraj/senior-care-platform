from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    APP_NAME: str = "સુદામા વૃધ્ધાશ્રમ, ડીસા - Senior Care Platform"
    VERSION: str = "1.0.0"
    DEBUG: bool = True

    DATABASE_URL: str = "sqlite:///./senior_care.db"
    POSTGRES_DATABASE_URL: Optional[str] = None

    SECRET_KEY: str = "gujarati-senior-care-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    UPLOAD_DIR: str = "uploads"
    FACE_EMBEDDINGS_DIR: str = "face_embeddings"
    AUDIO_DIR: str = "audio_recordings"

    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "qwen2.5:3b"

    VOSK_MODEL_PATH: str = "models/vosk-model-gu-small"
    PIPER_MODEL_PATH: str = "models/piper/gu_IN-gujarati-medium"

    CAMERA_INDEX: int = 0
    FALL_DETECTION_ENABLED: bool = False

    class Config:
        env_file = ".env"


settings = Settings()

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.FACE_EMBEDDINGS_DIR, exist_ok=True)
os.makedirs(settings.AUDIO_DIR, exist_ok=True)
