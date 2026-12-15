from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://postgres:postgres@db:5432/university_schedule"
    secret_key: str = "Python"
    access_token_minutes: int = 720
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
