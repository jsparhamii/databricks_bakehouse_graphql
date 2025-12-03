import { useQuery } from '@apollo/client'
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material'
import { GET_DASHBOARD_STATS, GET_SALES_BY_PRODUCT } from '../graphql/queries'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts'

interface DashboardStats {
  totalTransactions: number
  totalRevenue: number
  uniqueCustomers: number
  uniqueFranchises: number
  topProduct: string | null
  avgTransactionValue: number
}

interface ProductSales {
  product: string
  transactionCount: number
  totalRevenue: number
  totalQuantity: number
  avgTransactionValue: number
}

// Glowing Horizon colors
const COLORS = {
  blue: '#4272FF',
  cyan: '#42EAFF',
  amber: '#FFB343',
  coral: '#FF7E42',
}

export default function Dashboard() {
  const { data: statsData, loading: statsLoading, error: statsError } = useQuery<{ dashboardStats: DashboardStats }>(GET_DASHBOARD_STATS)
  const { data: productData, loading: productLoading } = useQuery<{ salesByProduct: string }>(GET_SALES_BY_PRODUCT)

  const stats = statsData?.dashboardStats
  const productStats: ProductSales[] = productData?.salesByProduct 
    ? JSON.parse(productData.salesByProduct) 
    : []

  if (statsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
        <CircularProgress sx={{ color: COLORS.blue }} size={32} />
      </Box>
    )
  }

  if (statsError) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        <Typography variant="subtitle2" fontWeight={600}>Connection Error</Typography>
        <Typography variant="body2">
          Unable to connect to Databricks. Check your configuration.
        </Typography>
      </Alert>
    )
  }

  return (
    <Box>
      {/* Page Title */}
      <Box mb={3}>
        <Typography variant="h5" fontWeight={700} color="text.primary">
          Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Bakehouse franchise performance overview
        </Typography>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={2} mb={4}>
        <Grid item xs={6} sm={3}>
          <MetricCard
            label="Transactions"
            value={stats?.totalTransactions.toLocaleString() ?? '—'}
            color={COLORS.blue}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <MetricCard
            label="Revenue"
            value={`$${(stats?.totalRevenue ?? 0).toLocaleString()}`}
            color={COLORS.cyan}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <MetricCard
            label="Customers"
            value={stats?.uniqueCustomers.toLocaleString() ?? '—'}
            color={COLORS.amber}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <MetricCard
            label="Avg. Transaction"
            value={`$${(stats?.avgTransactionValue ?? 0).toFixed(2)}`}
            color={COLORS.coral}
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Revenue by Product */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} color="text.primary" gutterBottom>
                Revenue by Product
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                Top 8 products ranked by total revenue
              </Typography>
              {productLoading ? (
                <Box display="flex" justifyContent="center" alignItems="center" height={300}>
                  <CircularProgress size={24} sx={{ color: COLORS.blue }} />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart 
                    data={productStats.slice(0, 8).reverse()} 
                    layout="vertical"
                    margin={{ top: 5, right: 60, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={true} vertical={false} />
                    <XAxis 
                      type="number"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickLine={false}
                    />
                    <YAxis 
                      type="category"
                      dataKey="product" 
                      tick={{ fill: '#1E293B', fontSize: 12 }}
                      width={100}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                      contentStyle={{ 
                        background: '#fff',
                        border: '1px solid #E2E8F0',
                        borderRadius: 8,
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                      }}
                    />
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor={COLORS.blue} />
                        <stop offset="100%" stopColor={COLORS.cyan} />
                      </linearGradient>
                    </defs>
                    <Bar dataKey="totalRevenue" fill="url(#revenueGradient)" radius={[0, 4, 4, 0]}>
                      <LabelList 
                        dataKey="totalRevenue" 
                        position="right" 
                        formatter={(value: number) => `$${(value / 1000).toFixed(1)}k`}
                        style={{ fill: '#64748B', fontSize: 11 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Transaction Count by Product */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} color="text.primary" gutterBottom>
                Transactions by Product
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                Top 8 products ranked by transaction count
              </Typography>
              {productLoading ? (
                <Box display="flex" justifyContent="center" alignItems="center" height={300}>
                  <CircularProgress size={24} sx={{ color: COLORS.amber }} />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart 
                    data={[...productStats].sort((a, b) => b.transactionCount - a.transactionCount).slice(0, 8).reverse()} 
                    layout="vertical"
                    margin={{ top: 5, right: 50, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={true} vertical={false} />
                    <XAxis 
                      type="number"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickLine={false}
                    />
                    <YAxis 
                      type="category"
                      dataKey="product" 
                      tick={{ fill: '#1E293B', fontSize: 12 }}
                      width={100}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      formatter={(value: number) => [value.toLocaleString(), 'Transactions']}
                      contentStyle={{ 
                        background: '#fff',
                        border: '1px solid #E2E8F0',
                        borderRadius: 8,
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                      }}
                    />
                    <defs>
                      <linearGradient id="transactionGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor={COLORS.amber} />
                        <stop offset="100%" stopColor={COLORS.coral} />
                      </linearGradient>
                    </defs>
                    <Bar dataKey="transactionCount" fill="url(#transactionGradient)" radius={[0, 4, 4, 0]}>
                      <LabelList 
                        dataKey="transactionCount" 
                        position="right" 
                        formatter={(value: number) => value.toLocaleString()}
                        style={{ fill: '#64748B', fontSize: 11 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Summary Cards */}
      <Grid container spacing={2} mt={2}>
        {stats?.topProduct && (
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              background: `linear-gradient(135deg, ${COLORS.blue}10 0%, ${COLORS.cyan}10 100%)`,
              borderColor: `${COLORS.blue}30`,
            }}>
              <CardContent>
                <Typography variant="caption" color="text.secondary" textTransform="uppercase" letterSpacing={0.5}>
                  Top Product
                </Typography>
                <Typography variant="h6" fontWeight={600} sx={{ color: COLORS.blue }}>
                  {stats.topProduct}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
        <Grid item xs={12} md={6}>
          <Card sx={{ 
            background: `linear-gradient(135deg, ${COLORS.amber}10 0%, ${COLORS.coral}10 100%)`,
            borderColor: `${COLORS.amber}30`,
          }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" textTransform="uppercase" letterSpacing={0.5}>
                Franchise Locations
              </Typography>
              <Typography variant="h6" fontWeight={600} sx={{ color: COLORS.coral }}>
                {stats?.uniqueFranchises ?? 0} locations
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

interface MetricCardProps {
  label: string
  value: string
  color: string
}

function MetricCard({ label, value, color }: MetricCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ py: 2 }}>
        <Typography variant="caption" color="text.secondary" textTransform="uppercase" letterSpacing={0.5}>
          {label}
        </Typography>
        <Typography variant="h5" fontWeight={700} sx={{ color }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  )
}
