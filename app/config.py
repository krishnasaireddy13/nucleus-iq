import os
from pathlib import Path

class Settings:
    PROJECT_NAME: str = "Nucleus IQ / LabelMate All-India Regulatory Engine"
    VERSION: str = "2.4.0-PROD"
    
    # Paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    DB_PATH: Path = BASE_DIR / "local_data" / "rules.db"
    
    # Cloud & Local LLM Settings
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_URL", "http://localhost:11434")
    MODEL_NAME: str = os.getenv("LOCAL_MODEL_NAME", "fssai-model")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    LLM_TIMEOUT_SECONDS: int = 45
    LLM_TEMPERATURE: float = 0.1
    
    # Host settings
    HOST: str = "0.0.0.0"
    PORT: int = int(os.getenv("PORT", 8000))

settings = Settings()
