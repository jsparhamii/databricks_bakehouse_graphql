import { gql } from '@apollo/client'

export const GET_DASHBOARD_STATS = gql`
  query GetDashboardStats {
    dashboardStats {
      totalTransactions
      totalRevenue
      uniqueCustomers
      uniqueFranchises
      topProduct
      avgTransactionValue
    }
  }
`

export const GET_SALES_TRANSACTIONS = gql`
  query GetSalesTransactions($limit: Int, $offset: Int, $product: String, $paymentMethod: String) {
    salesTransactions(limit: $limit, offset: $offset, product: $product, paymentMethod: $paymentMethod) {
      transactionId
      customerId
      franchiseId
      dateTime
      product
      quantity
      unitPrice
      totalPrice
      paymentMethod
    }
  }
`

export const GET_CUSTOMERS = gql`
  query GetCustomers($limit: Int, $city: String, $country: String) {
    customers(limit: $limit, city: $city, country: $country) {
      customerId
      firstName
      lastName
      emailAddress
      city
      state
      country
      continent
      gender
    }
  }
`

export const GET_FRANCHISES = gql`
  query GetFranchises($limit: Int, $country: String) {
    franchises(limit: $limit, country: $country) {
      franchiseId
      name
      city
      district
      zipcode
      country
      size
      longitude
      latitude
      supplierId
    }
  }
`

export const GET_SUPPLIERS = gql`
  query GetSuppliers($limit: Int) {
    suppliers(limit: $limit) {
      supplierId
      name
      ingredient
      continent
      city
      size
      approved
    }
  }
`

export const GET_PRODUCTS = gql`
  query GetProducts {
    products
  }
`

export const GET_PAYMENT_METHODS = gql`
  query GetPaymentMethods {
    paymentMethods
  }
`

export const GET_SALES_BY_PRODUCT = gql`
  query GetSalesByProduct {
    salesByProduct
  }
`

export const GET_SALES_BY_FRANCHISE = gql`
  query GetSalesByFranchise {
    salesByFranchise
  }
`

export const GET_TABLES = gql`
  query GetTables($catalog: String, $schema: String) {
    tables(catalog: $catalog, schema: $schema)
  }
`

export const GET_TABLE_INFO = gql`
  query GetTableInfo($tableName: String!, $catalog: String, $schema: String) {
    tableInfo(tableName: $tableName, catalog: $catalog, schema: $schema) {
      name
      catalog
      schemaName
      columns {
        name
        type
        nullable
        comment
      }
    }
  }
`

export const EXECUTE_QUERY = gql`
  query ExecuteQuery($sql: String!) {
    executeQuery(sql: $sql) {
      data
      rowCount
      columns
    }
  }
`

// New query for map data - franchises with transaction aggregates
export const GET_FRANCHISE_MAP_DATA = gql`
  query GetFranchiseMapData {
    franchises(limit: 500) {
      franchiseId
      name
      city
      country
      size
      longitude
      latitude
    }
    salesByFranchise
  }
`
