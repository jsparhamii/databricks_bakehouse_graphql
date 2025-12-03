import { useState } from 'react'
import { useQuery } from '@apollo/client'
import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Grid,
} from '@mui/material'
import { GET_SALES_TRANSACTIONS, GET_PRODUCTS, GET_PAYMENT_METHODS } from '../graphql/queries'

interface SalesTransaction {
  transactionId: number
  customerId: number | null
  franchiseId: number | null
  dateTime: string | null
  product: string | null
  quantity: number | null
  unitPrice: number | null
  totalPrice: number | null
  paymentMethod: string | null
}

export default function SalesTable() {
  const [limit, setLimit] = useState(25)
  const [offset, setOffset] = useState(0)
  const [productFilter, setProductFilter] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('')

  const { data, loading, error, refetch } = useQuery<{ salesTransactions: SalesTransaction[] }>(GET_SALES_TRANSACTIONS, {
    variables: { 
      limit, 
      offset,
      product: productFilter || null,
      paymentMethod: paymentFilter || null,
    },
  })

  const { data: productsData } = useQuery<{ products: string[] }>(GET_PRODUCTS)
  const { data: paymentData } = useQuery<{ paymentMethods: string[] }>(GET_PAYMENT_METHODS)

  const transactions = data?.salesTransactions ?? []
  const products = productsData?.products ?? []
  const paymentMethods = paymentData?.paymentMethods ?? []

  const handleSearch = () => {
    setOffset(0)
    refetch({
      limit,
      offset: 0,
      product: productFilter || null,
      paymentMethod: paymentFilter || null,
    })
  }

  const handleChangePage = (_: unknown, newPage: number) => {
    setOffset(newPage * limit)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLimit(parseInt(event.target.value, 10))
    setOffset(0)
  }

  return (
    <Box>
      {/* Header */}
      <Box mb={3}>
        <Typography variant="h5" fontWeight={700} color="text.primary">
          Transactions
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Sales transaction records from all franchise locations
        </Typography>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ py: 2 }}>
          <Grid container spacing={2} alignItems="flex-end">
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Product</InputLabel>
                <Select
                  value={productFilter}
                  onChange={(e) => setProductFilter(e.target.value)}
                  label="Product"
                >
                  <MenuItem value="">All Products</MenuItem>
                  {products.map((p) => (
                    <MenuItem key={p} value={p}>{p}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Payment</InputLabel>
                <Select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  label="Payment"
                >
                  <MenuItem value="">All Methods</MenuItem>
                  {paymentMethods.map((pm) => (
                    <MenuItem key={pm} value={pm}>{pm}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <Button variant="contained" onClick={handleSearch} fullWidth disableElevation>
                Apply Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" p={4}>
            <CircularProgress size={24} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ m: 2 }}>
            Error loading data: {error.message}
          </Alert>
        ) : transactions.length === 0 ? (
          <Box textAlign="center" p={4}>
            <Typography variant="body2" color="text.secondary">
              No transactions found
            </Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Date/Time</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Franchise</TableCell>
                    <TableCell>Product</TableCell>
                    <TableCell align="right">Qty</TableCell>
                    <TableCell align="right">Unit</TableCell>
                    <TableCell align="right">Total</TableCell>
                    <TableCell>Payment</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx.transactionId} hover>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace" fontSize={12}>
                          {tx.transactionId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" fontSize={12}>
                          {tx.dateTime ? new Date(tx.dateTime).toLocaleString() : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace" fontSize={12}>
                          {tx.customerId ?? '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace" fontSize={12}>
                          {tx.franchiseId ?? '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontSize={12}>
                          {tx.product ?? '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontFamily="monospace" fontSize={12}>
                          {tx.quantity ?? '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontFamily="monospace" fontSize={12}>
                          {tx.unitPrice ? `$${tx.unitPrice}` : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={600} fontFamily="monospace" fontSize={12}>
                          {tx.totalPrice ? `$${tx.totalPrice}` : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={tx.paymentMethod ?? '—'} 
                          size="small" 
                          variant="outlined"
                          sx={{ fontSize: 11, height: 22 }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={-1}
              rowsPerPage={limit}
              page={Math.floor(offset / limit)}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelDisplayedRows={({ from, to }) => `${from}–${to}`}
            />
          </>
        )}
      </Card>
    </Box>
  )
}
