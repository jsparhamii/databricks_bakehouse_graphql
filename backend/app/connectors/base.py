"""Base connector interface for database abstraction."""
from abc import ABC, abstractmethod
from typing import Any


class BaseConnector(ABC):
    """Abstract base class for all database connectors.
    
    This provides a consistent interface for querying different databases.
    Implement this class to add support for new database types.
    """
    
    @abstractmethod
    def connect(self) -> None:
        """Establish connection to the database."""
        pass
    
    @abstractmethod
    def disconnect(self) -> None:
        """Close the database connection."""
        pass
    
    @abstractmethod
    def execute_query(self, query: str, params: dict[str, Any] | None = None) -> list[dict[str, Any]]:
        """Execute a query and return results as a list of dictionaries.
        
        Args:
            query: SQL query string
            params: Optional parameters for parameterized queries
            
        Returns:
            List of dictionaries, each representing a row
        """
        pass
    
    @abstractmethod
    def get_tables(self, catalog: str | None = None, schema: str | None = None) -> list[str]:
        """Get list of available tables.
        
        Args:
            catalog: Optional catalog name
            schema: Optional schema name
            
        Returns:
            List of table names
        """
        pass
    
    @abstractmethod
    def get_table_schema(self, table_name: str, catalog: str | None = None, schema: str | None = None) -> list[dict[str, Any]]:
        """Get schema information for a table.
        
        Args:
            table_name: Name of the table
            catalog: Optional catalog name
            schema: Optional schema name
            
        Returns:
            List of column definitions
        """
        pass
    
    def __enter__(self) -> "BaseConnector":
        """Context manager entry."""
        self.connect()
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb) -> None:
        """Context manager exit."""
        self.disconnect()

