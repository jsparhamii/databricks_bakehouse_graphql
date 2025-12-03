"""GraphQL type definitions using Strawberry."""
import strawberry
from typing import Optional
from datetime import datetime
import json


@strawberry.type
class ColumnInfo:
    """Column schema information."""
    name: str
    type: str
    nullable: bool
    comment: Optional[str] = None


@strawberry.type
class TableInfo:
    """Table metadata."""
    name: str
    catalog: str
    schema_name: str  # 'schema' is reserved
    columns: list[ColumnInfo]


@strawberry.type
class QueryResult:
    """Generic query result with JSON data."""
    data: str  # JSON string of results
    row_count: int
    columns: list[str]


# Bakehouse-specific types based on samples.bakehouse dataset

@strawberry.type
class SalesTransaction:
    """A sales transaction from the bakehouse."""
    transaction_id: int
    customer_id: Optional[int] = None
    franchise_id: Optional[int] = None
    date_time: Optional[str] = None
    product: Optional[str] = None
    quantity: Optional[int] = None
    unit_price: Optional[int] = None
    total_price: Optional[int] = None
    payment_method: Optional[str] = None


@strawberry.type
class Customer:
    """A customer from samples.bakehouse.sales_customers."""
    customer_id: int
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email_address: Optional[str] = None
    phone_number: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    continent: Optional[str] = None
    postal_zip_code: Optional[int] = None
    gender: Optional[str] = None


@strawberry.type
class Franchise:
    """A franchise from samples.bakehouse.sales_franchises."""
    franchise_id: int
    name: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    zipcode: Optional[str] = None
    country: Optional[str] = None
    size: Optional[str] = None
    longitude: Optional[float] = None
    latitude: Optional[float] = None
    supplier_id: Optional[int] = None


@strawberry.type
class Supplier:
    """A supplier from samples.bakehouse.sales_suppliers."""
    supplier_id: int
    name: Optional[str] = None
    ingredient: Optional[str] = None
    continent: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    size: Optional[str] = None
    longitude: Optional[float] = None
    latitude: Optional[float] = None
    approved: Optional[str] = None


@strawberry.type
class CustomerReview:
    """A customer review from samples.bakehouse.media_customer_reviews."""
    review_id: Optional[int] = None
    customer_id: Optional[int] = None
    franchise_id: Optional[int] = None
    rating: Optional[int] = None
    review_text: Optional[str] = None
    review_date: Optional[str] = None


@strawberry.type
class DashboardStats:
    """Aggregated statistics for the dashboard."""
    total_transactions: int
    total_revenue: int
    unique_customers: int
    unique_franchises: int
    top_product: Optional[str] = None
    avg_transaction_value: Optional[float] = None
