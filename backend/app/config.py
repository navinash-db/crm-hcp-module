from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    GROQ_API_KEY: str = "your_groq_api_key"
    DATABASE_URL: str = "sqlite:///./crm_hcp.db"

    class Config:
        env_file = ".env"

settings = Settings()
