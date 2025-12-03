"""Databricks SQL connector implementation."""
from typing import Any, Literal
from databricks import sql
from databricks.sql.client import Connection, Cursor

from .base import BaseConnector
from ..config import get_settings


class DatabricksConnector(BaseConnector):
    """Connector for Databricks SQL warehouses.
    
    Supports three authentication methods:
    - token: Personal Access Token (PAT)
    - oauth: OAuth M2M with client_id and client_secret
    - profile: Databricks CLI profile from ~/.databrickscfg
    """
    
    def __init__(
        self,
        auth_type: Literal["token", "oauth", "profile"] | None = None,
        server_hostname: str | None = None,
        http_path: str | None = None,
        # Token auth
        access_token: str | None = None,
        # OAuth M2M auth
        client_id: str | None = None,
        client_secret: str | None = None,
        # Profile auth
        profile: str | None = None,
        # Catalog/Schema
        catalog: str | None = None,
        schema: str | None = None,
    ):
        """Initialize the Databricks connector.
        
        Args:
            auth_type: Authentication method - "token", "oauth", or "profile"
            server_hostname: Databricks workspace hostname (not needed for profile auth)
            http_path: SQL warehouse HTTP path
            access_token: Personal access token (for token auth)
            client_id: OAuth client ID (for oauth auth)
            client_secret: OAuth client secret (for oauth auth)
            profile: Databricks CLI profile name (for profile auth)
            catalog: Default catalog to use
            schema: Default schema to use
        """
        settings = get_settings()
        
        # Authentication configuration
        self.auth_type = auth_type or settings.databricks_auth_type
        
        # Connection settings
        self.server_hostname = server_hostname or settings.databricks_server_hostname
        self.http_path = http_path or settings.databricks_http_path
        
        # Token authentication
        self.access_token = access_token or settings.databricks_access_token
        
        # OAuth M2M authentication
        self.client_id = client_id or settings.databricks_client_id
        self.client_secret = client_secret or settings.databricks_client_secret
        
        # Profile authentication
        self.profile = profile or settings.databricks_profile
        
        # Catalog and schema
        self.catalog = catalog or settings.databricks_catalog
        self.schema = schema or settings.databricks_schema
        
        self._connection: Connection | None = None
        self._cursor: Cursor | None = None
        self._sdk_config = None
    
    def _get_sdk_config(self):
        """Get or create the Databricks SDK config for profile auth."""
        if self._sdk_config is None:
            from databricks.sdk.core import Config
            self._sdk_config = Config(profile=self.profile)
        return self._sdk_config
    
    def connect(self) -> None:
        """Establish connection to Databricks."""
        if self._connection is not None:
            return
        
        if self.auth_type == "profile":
            # Profile-based auth using SDK config
            config = self._get_sdk_config()
            
            # Get the hostname from the profile
            hostname = self.server_hostname
            if config.host:
                hostname = config.host.replace("https://", "").replace("http://", "").rstrip("/")
            
            # Get access token from the SDK config
            # The SDK handles token refresh for OAuth-based profiles
            headers = config.authenticate()
            auth_header = headers.get("Authorization", "")
            
            if auth_header.startswith("Bearer "):
                token = auth_header[7:]
                self._connection = sql.connect(
                    server_hostname=hostname,
                    http_path=self.http_path,
                    access_token=token,
                    catalog=self.catalog,
                    schema=self.schema,
                )
            else:
                # Fallback: try using credentials_provider properly
                from databricks.sdk.core import Config
                
                def credential_provider():
                    cfg = Config(profile=self.profile)
                    return cfg.authenticate()
                
                self._connection = sql.connect(
                    server_hostname=hostname,
                    http_path=self.http_path,
                    credentials_provider=credential_provider,
                    catalog=self.catalog,
                    schema=self.schema,
                )
                
        elif self.auth_type == "oauth":
            # OAuth M2M (client credentials) authentication
            self._connection = sql.connect(
                server_hostname=self.server_hostname,
                http_path=self.http_path,
                client_id=self.client_id,
                client_secret=self.client_secret,
                catalog=self.catalog,
                schema=self.schema,
            )
        else:
            # Token auth (default)
            self._connection = sql.connect(
                server_hostname=self.server_hostname,
                http_path=self.http_path,
                access_token=self.access_token,
                catalog=self.catalog,
                schema=self.schema,
            )
        
        self._cursor = self._connection.cursor()
    
    def disconnect(self) -> None:
        """Close the Databricks connection."""
        if self._cursor:
            self._cursor.close()
            self._cursor = None
        if self._connection:
            self._connection.close()
            self._connection = None
    
    def execute_query(self, query: str, params: dict[str, Any] | None = None) -> list[dict[str, Any]]:
        """Execute a SQL query and return results.
        
        Args:
            query: SQL query string
            params: Optional parameters (not yet fully supported)
            
        Returns:
            List of row dictionaries
        """
        if self._cursor is None:
            self.connect()
        
        self._cursor.execute(query)
        
        columns = [desc[0] for desc in self._cursor.description]
        rows = self._cursor.fetchall()
        
        return [dict(zip(columns, row)) for row in rows]
    
    def get_tables(self, catalog: str | None = None, schema: str | None = None) -> list[str]:
        """Get list of tables in the specified catalog/schema.
        
        Args:
            catalog: Catalog name (defaults to configured catalog)
            schema: Schema name (defaults to configured schema)
            
        Returns:
            List of table names
        """
        cat = catalog or self.catalog
        sch = schema or self.schema
        
        query = f"SHOW TABLES IN {cat}.{sch}"
        results = self.execute_query(query)
        
        return [row.get("tableName", row.get("table_name", "")) for row in results]
    
    def get_table_schema(
        self, 
        table_name: str, 
        catalog: str | None = None, 
        schema: str | None = None
    ) -> list[dict[str, Any]]:
        """Get column schema for a table.
        
        Args:
            table_name: Name of the table
            catalog: Optional catalog override
            schema: Optional schema override
            
        Returns:
            List of column definitions with name, type, and nullable info
        """
        cat = catalog or self.catalog
        sch = schema or self.schema
        
        query = f"DESCRIBE TABLE {cat}.{sch}.{table_name}"
        results = self.execute_query(query)
        
        return [
            {
                "name": row.get("col_name", ""),
                "type": row.get("data_type", ""),
                "nullable": True,  # Databricks doesn't easily expose this
                "comment": row.get("comment", ""),
            }
            for row in results
            if row.get("col_name") and not row.get("col_name", "").startswith("#")
        ]
    
    def get_auth_info(self) -> dict[str, str]:
        """Return information about the current authentication method."""
        info = {"auth_type": self.auth_type}
        
        if self.auth_type == "profile":
            info["profile"] = self.profile
        elif self.auth_type == "oauth":
            info["client_id"] = self.client_id[:8] + "..." if self.client_id else ""
        else:
            info["token_prefix"] = self.access_token[:8] + "..." if self.access_token else ""
        
        return info


# Singleton instance for reuse
_connector_instance: DatabricksConnector | None = None


def get_databricks_connector() -> DatabricksConnector:
    """Get or create the singleton Databricks connector."""
    global _connector_instance
    if _connector_instance is None:
        _connector_instance = DatabricksConnector()
    return _connector_instance


def reset_connector() -> None:
    """Reset the singleton connector (useful when config changes)."""
    global _connector_instance
    if _connector_instance is not None:
        _connector_instance.disconnect()
        _connector_instance = None
