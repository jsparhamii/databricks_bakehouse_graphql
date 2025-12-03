"""GraphQL Query resolvers."""
import strawberry
import json
from typing import Optional

from ..schemas.types import (
    TableInfo,
    ColumnInfo,
    QueryResult,
    SalesTransaction,
    Customer,
    Franchise,
    Supplier,
    DashboardStats,
)
from ..connectors.databricks import get_databricks_connector


@strawberry.type
class Query:
    """Root GraphQL Query type."""
    
    @strawberry.field
    def tables(
        self,
        catalog: Optional[str] = None,
        schema: Optional[str] = None,
    ) -> list[str]:
        """Get list of available tables."""
        connector = get_databricks_connector()
        connector.connect()
        return connector.get_tables(catalog=catalog, schema=schema)
    
    @strawberry.field
    def table_info(
        self,
        table_name: str,
        catalog: Optional[str] = None,
        schema: Optional[str] = None,
    ) -> TableInfo:
        """Get schema information for a specific table."""
        connector = get_databricks_connector()
        connector.connect()
        
        columns_data = connector.get_table_schema(
            table_name=table_name,
            catalog=catalog,
            schema=schema,
        )
        
        columns = [
            ColumnInfo(
                name=col["name"],
                type=col["type"],
                nullable=col["nullable"],
                comment=col.get("comment"),
            )
            for col in columns_data
        ]
        
        return TableInfo(
            name=table_name,
            catalog=catalog or connector.catalog,
            schema_name=schema or connector.schema,
            columns=columns,
        )
    
    @strawberry.field
    def execute_query(self, sql: str) -> QueryResult:
        """Execute a raw SQL query (use with caution)."""
        connector = get_databricks_connector()
        connector.connect()
        
        results = connector.execute_query(sql)
        columns = list(results[0].keys()) if results else []
        
        # Convert any non-serializable types
        def serialize_value(v):
            if hasattr(v, 'isoformat'):
                return v.isoformat()
            return v
        
        serialized = [
            {k: serialize_value(v) for k, v in row.items()}
            for row in results
        ]
        
        return QueryResult(
            data=json.dumps(serialized),
            row_count=len(results),
            columns=columns,
        )
    
    # Bakehouse-specific queries
    
    @strawberry.field
    def sales_transactions(
        self,
        limit: int = 100,
        offset: int = 0,
        product: Optional[str] = None,
        payment_method: Optional[str] = None,
    ) -> list[SalesTransaction]:
        """Get sales transactions from the bakehouse dataset."""
        connector = get_databricks_connector()
        connector.connect()
        
        where_clauses = []
        if product:
            where_clauses.append(f"product LIKE '%{product}%'")
        if payment_method:
            where_clauses.append(f"paymentMethod = '{payment_method}'")
        
        where_sql = f"WHERE {' AND '.join(where_clauses)}" if where_clauses else ""
        
        query = f"""
            SELECT 
                transactionID,
                customerID,
                franchiseID,
                dateTime,
                product,
                quantity,
                unitPrice,
                totalPrice,
                paymentMethod
            FROM samples.bakehouse.sales_transactions
            {where_sql}
            ORDER BY dateTime DESC
            LIMIT {limit} OFFSET {offset}
        """
        
        results = connector.execute_query(query)
        
        return [
            SalesTransaction(
                transaction_id=row.get("transactionID", 0),
                customer_id=row.get("customerID"),
                franchise_id=row.get("franchiseID"),
                date_time=str(row.get("dateTime")) if row.get("dateTime") else None,
                product=row.get("product"),
                quantity=row.get("quantity"),
                unit_price=row.get("unitPrice"),
                total_price=row.get("totalPrice"),
                payment_method=row.get("paymentMethod"),
            )
            for row in results
        ]
    
    @strawberry.field
    def customers(
        self, 
        limit: int = 100,
        city: Optional[str] = None,
        country: Optional[str] = None,
    ) -> list[Customer]:
        """Get customers from the bakehouse dataset."""
        connector = get_databricks_connector()
        connector.connect()
        
        where_clauses = []
        if city:
            where_clauses.append(f"city LIKE '%{city}%'")
        if country:
            where_clauses.append(f"country = '{country}'")
        
        where_sql = f"WHERE {' AND '.join(where_clauses)}" if where_clauses else ""
        
        query = f"""
            SELECT 
                customerID,
                first_name,
                last_name,
                email_address,
                phone_number,
                address,
                city,
                state,
                country,
                continent,
                postal_zip_code,
                gender
            FROM samples.bakehouse.sales_customers
            {where_sql}
            LIMIT {limit}
        """
        
        results = connector.execute_query(query)
        
        return [
            Customer(
                customer_id=row.get("customerID", 0),
                first_name=row.get("first_name"),
                last_name=row.get("last_name"),
                email_address=row.get("email_address"),
                phone_number=row.get("phone_number"),
                address=row.get("address"),
                city=row.get("city"),
                state=row.get("state"),
                country=row.get("country"),
                continent=row.get("continent"),
                postal_zip_code=row.get("postal_zip_code"),
                gender=row.get("gender"),
            )
            for row in results
        ]
    
    @strawberry.field
    def franchises(self, limit: int = 100, country: Optional[str] = None) -> list[Franchise]:
        """Get franchise locations."""
        connector = get_databricks_connector()
        connector.connect()
        
        where_sql = f"WHERE country = '{country}'" if country else ""
        
        query = f"""
            SELECT 
                franchiseID,
                name,
                city,
                district,
                zipcode,
                country,
                size,
                longitude,
                latitude,
                supplierID
            FROM samples.bakehouse.sales_franchises
            {where_sql}
            LIMIT {limit}
        """
        
        results = connector.execute_query(query)
        
        return [
            Franchise(
                franchise_id=row.get("franchiseID", 0),
                name=row.get("name"),
                city=row.get("city"),
                district=row.get("district"),
                zipcode=row.get("zipcode"),
                country=row.get("country"),
                size=row.get("size"),
                longitude=row.get("longitude"),
                latitude=row.get("latitude"),
                supplier_id=row.get("supplierID"),
            )
            for row in results
        ]
    
    @strawberry.field
    def suppliers(self, limit: int = 100) -> list[Supplier]:
        """Get supplier information."""
        connector = get_databricks_connector()
        connector.connect()
        
        query = f"""
            SELECT 
                supplierID,
                name,
                ingredient,
                continent,
                city,
                district,
                size,
                longitude,
                latitude,
                approved
            FROM samples.bakehouse.sales_suppliers
            LIMIT {limit}
        """
        
        results = connector.execute_query(query)
        
        return [
            Supplier(
                supplier_id=row.get("supplierID", 0),
                name=row.get("name"),
                ingredient=row.get("ingredient"),
                continent=row.get("continent"),
                city=row.get("city"),
                district=row.get("district"),
                size=row.get("size"),
                longitude=row.get("longitude"),
                latitude=row.get("latitude"),
                approved=row.get("approved"),
            )
            for row in results
        ]
    
    @strawberry.field
    def products(self) -> list[str]:
        """Get distinct products."""
        connector = get_databricks_connector()
        connector.connect()
        
        query = """
            SELECT DISTINCT product 
            FROM samples.bakehouse.sales_transactions 
            WHERE product IS NOT NULL
            ORDER BY product
        """
        
        results = connector.execute_query(query)
        return [row["product"] for row in results if row.get("product")]
    
    @strawberry.field
    def payment_methods(self) -> list[str]:
        """Get distinct payment methods."""
        connector = get_databricks_connector()
        connector.connect()
        
        query = """
            SELECT DISTINCT paymentMethod 
            FROM samples.bakehouse.sales_transactions 
            WHERE paymentMethod IS NOT NULL
            ORDER BY paymentMethod
        """
        
        results = connector.execute_query(query)
        return [row["paymentMethod"] for row in results if row.get("paymentMethod")]
    
    @strawberry.field
    def dashboard_stats(self) -> DashboardStats:
        """Get aggregated dashboard statistics."""
        connector = get_databricks_connector()
        connector.connect()
        
        query = """
            SELECT 
                COUNT(*) as total_transactions,
                COALESCE(SUM(totalPrice), 0) as total_revenue,
                COUNT(DISTINCT customerID) as unique_customers,
                COUNT(DISTINCT franchiseID) as unique_franchises,
                AVG(totalPrice) as avg_transaction_value
            FROM samples.bakehouse.sales_transactions
        """
        
        results = connector.execute_query(query)
        stats = results[0] if results else {}
        
        # Get top product
        product_query = """
            SELECT product, SUM(totalPrice) as revenue
            FROM samples.bakehouse.sales_transactions
            WHERE product IS NOT NULL
            GROUP BY product
            ORDER BY revenue DESC
            LIMIT 1
        """
        
        product_results = connector.execute_query(product_query)
        top_product = product_results[0]["product"] if product_results else None
        
        return DashboardStats(
            total_transactions=stats.get("total_transactions", 0),
            total_revenue=int(stats.get("total_revenue", 0)),
            unique_customers=stats.get("unique_customers", 0),
            unique_franchises=stats.get("unique_franchises", 0),
            top_product=top_product,
            avg_transaction_value=float(stats.get("avg_transaction_value", 0)) if stats.get("avg_transaction_value") else 0,
        )
    
    @strawberry.field
    def sales_by_product(self) -> str:
        """Get sales aggregated by product (returns JSON)."""
        connector = get_databricks_connector()
        connector.connect()
        
        query = """
            SELECT 
                product,
                COUNT(*) as transaction_count,
                SUM(totalPrice) as total_revenue,
                SUM(quantity) as total_quantity,
                AVG(totalPrice) as avg_transaction_value
            FROM samples.bakehouse.sales_transactions
            WHERE product IS NOT NULL
            GROUP BY product
            ORDER BY total_revenue DESC
        """
        
        results = connector.execute_query(query)
        
        serialized = [
            {
                "product": row["product"],
                "transactionCount": row["transaction_count"],
                "totalRevenue": int(row["total_revenue"]) if row["total_revenue"] else 0,
                "totalQuantity": int(row["total_quantity"]) if row["total_quantity"] else 0,
                "avgTransactionValue": float(row["avg_transaction_value"]) if row["avg_transaction_value"] else 0,
            }
            for row in results
        ]
        
        return json.dumps(serialized)
    
    @strawberry.field
    def sales_by_franchise(self) -> str:
        """Get sales aggregated by franchise (returns JSON)."""
        connector = get_databricks_connector()
        connector.connect()
        
        query = """
            SELECT 
                t.franchiseID,
                f.name as franchise_name,
                f.city,
                f.country,
                COUNT(*) as transaction_count,
                SUM(t.totalPrice) as total_revenue
            FROM samples.bakehouse.sales_transactions t
            LEFT JOIN samples.bakehouse.sales_franchises f ON t.franchiseID = f.franchiseID
            GROUP BY t.franchiseID, f.name, f.city, f.country
            ORDER BY total_revenue DESC
            LIMIT 50
        """
        
        results = connector.execute_query(query)
        
        serialized = [
            {
                "franchiseId": row["franchiseID"],
                "franchiseName": row["franchise_name"],
                "city": row["city"],
                "country": row["country"],
                "transactionCount": row["transaction_count"],
                "totalRevenue": int(row["total_revenue"]) if row["total_revenue"] else 0,
            }
            for row in results
        ]
        
        return json.dumps(serialized)
