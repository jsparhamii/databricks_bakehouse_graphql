"""Application configuration using Pydantic Settings."""
from pydantic_settings import BaseSettings
from pydantic import Field
from functools import lru_cache
from enum import Enum
from typing import Literal


class AuthType(str, Enum):
    """Databricks authentication methods."""
    TOKEN = "token"           # Personal Access Token
    OAUTH = "oauth"           # OAuth M2M (client credentials)
    PROFILE = "profile"       # Databricks CLI profile (~/.databrickscfg)


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Databricks Authentication Type
    # Options: "token", "oauth", "profile"
    databricks_auth_type: Literal["token", "oauth", "profile"] = "token"
    
    # Databricks Connection (required for token/oauth auth)
    databricks_server_hostname: str = ""
    databricks_http_path: str = ""
    
    # Token Authentication
    databricks_access_token: str = ""
    
    # OAuth M2M Authentication (client credentials flow)
    databricks_client_id: str = ""
    databricks_client_secret: str = ""
    
    # Profile Authentication (uses ~/.databrickscfg)
    databricks_profile: str = "DEFAULT"
    
    # Default catalog and schema
    databricks_catalog: str = "samples"
    databricks_schema: str = "bakehouse"
    
    # Server Configuration
    host: str = "0.0.0.0"
    port: int = 8000
    debug: bool = True
    
    # CORS Configuration
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
