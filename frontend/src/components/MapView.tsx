import { useState, useMemo } from 'react'
import { useQuery } from '@apollo/client'
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
} from '@mui/material'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import { GET_FRANCHISES, GET_SALES_BY_FRANCHISE, GET_PRODUCTS } from '../graphql/queries'
import 'leaflet/dist/leaflet.css'

interface Franchise {
  franchiseId: number
  name: string | null
  city: string | null
  country: string | null
  size: string | null
  longitude: number | null
  latitude: number | null
}

interface FranchiseSales {
  franchiseId: number
  franchiseName: string | null
  city: string | null
  country: string | null
  transactionCount: number
  totalRevenue: number
}

// Glowing Horizon colors
const COLORS = {
  blue: '#4272FF',
  cyan: '#42EAFF',
  amber: '#FFB343',
  coral: '#FF7E42',
}

// Component to fit map bounds
function FitBounds({ locations }: { locations: [number, number][] }) {
  const map = useMap()
  
  useMemo(() => {
    if (locations.length > 0) {
      const bounds = locations.map(([lat, lng]) => [lat, lng] as [number, number])
      map.fitBounds(bounds, { padding: [20, 20] })
    }
  }, [locations, map])
  
  return null
}

export default function MapView() {
  const [countryFilter, setCountryFilter] = useState<string>('')
  const [sizeFilter, setSizeFilter] = useState<string>('')

  const { data: franchiseData, loading: franchiseLoading, error: franchiseError } = useQuery<{ franchises: Franchise[] }>(
    GET_FRANCHISES,
    { variables: { limit: 500 } }
  )
  
  const { data: salesData, loading: salesLoading } = useQuery<{ salesByFranchise: string }>(GET_SALES_BY_FRANCHISE)

  const franchises = franchiseData?.franchises ?? []
  const salesByFranchise: FranchiseSales[] = salesData?.salesByFranchise 
    ? JSON.parse(salesData.salesByFranchise) 
    : []

  // Create a map of franchise sales for quick lookup
  const salesMap = useMemo(() => {
    const map = new Map<number, FranchiseSales>()
    salesByFranchise.forEach(sale => {
      map.set(sale.franchiseId, sale)
    })
    return map
  }, [salesByFranchise])

  // Get unique countries and sizes for filters
  const countries = useMemo(() => {
    const unique = new Set(franchises.map(f => f.country).filter(Boolean))
    return Array.from(unique).sort()
  }, [franchises])

  const sizes = useMemo(() => {
    const unique = new Set(franchises.map(f => f.size).filter(Boolean))
    return Array.from(unique).sort()
  }, [franchises])

  // Filter franchises
  const filteredFranchises = useMemo(() => {
    return franchises.filter(f => {
      if (countryFilter && f.country !== countryFilter) return false
      if (sizeFilter && f.size !== sizeFilter) return false
      return f.latitude && f.longitude
    })
  }, [franchises, countryFilter, sizeFilter])

  // Get valid locations for bounds
  const validLocations = useMemo(() => {
    return filteredFranchises
      .filter(f => f.latitude && f.longitude)
      .map(f => [f.latitude!, f.longitude!] as [number, number])
  }, [filteredFranchises])

  // Calculate stats for filtered franchises
  const filteredStats = useMemo(() => {
    let totalRevenue = 0
    let totalTransactions = 0
    filteredFranchises.forEach(f => {
      const sales = salesMap.get(f.franchiseId)
      if (sales) {
        totalRevenue += sales.totalRevenue
        totalTransactions += sales.transactionCount
      }
    })
    return { totalRevenue, totalTransactions, locationCount: filteredFranchises.length }
  }, [filteredFranchises, salesMap])

  const clearFilters = () => {
    setCountryFilter('')
    setSizeFilter('')
  }

  if (franchiseLoading || salesLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
        <CircularProgress sx={{ color: COLORS.blue }} size={32} />
      </Box>
    )
  }

  if (franchiseError) {
    return (
      <Alert severity="error">
        Error loading data: {franchiseError.message}
      </Alert>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box mb={3}>
        <Typography variant="h5" fontWeight={700} color="text.primary">
          Franchise Map
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Geographic distribution of bakehouse franchise locations
        </Typography>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Country</InputLabel>
                <Select
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  label="Country"
                >
                  <MenuItem value="">All Countries</MenuItem>
                  {countries.map((c) => (
                    <MenuItem key={c} value={c}>{c}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Size</InputLabel>
                <Select
                  value={sizeFilter}
                  onChange={(e) => setSizeFilter(e.target.value)}
                  label="Size"
                >
                  <MenuItem value="">All Sizes</MenuItem>
                  {sizes.map((s) => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button 
                variant="outlined" 
                onClick={clearFilters}
                disabled={!countryFilter && !sizeFilter}
                fullWidth
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Stats */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={4}>
          <Card sx={{ bgcolor: `${COLORS.blue}10`, borderColor: `${COLORS.blue}30` }}>
            <CardContent sx={{ py: 1.5, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} sx={{ color: COLORS.blue }}>
                {filteredStats.locationCount}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Locations
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={4}>
          <Card sx={{ bgcolor: `${COLORS.cyan}10`, borderColor: `${COLORS.cyan}30` }}>
            <CardContent sx={{ py: 1.5, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} sx={{ color: '#0891B2' }}>
                {filteredStats.totalTransactions.toLocaleString()}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Transactions
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={4}>
          <Card sx={{ bgcolor: `${COLORS.amber}10`, borderColor: `${COLORS.amber}30` }}>
            <CardContent sx={{ py: 1.5, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} sx={{ color: '#B45309' }}>
                ${(filteredStats.totalRevenue / 1000).toFixed(1)}k
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Revenue
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Active Filters */}
      {(countryFilter || sizeFilter) && (
        <Box display="flex" gap={1} mb={2}>
          <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
            Filters:
          </Typography>
          {countryFilter && (
            <Chip 
              label={`Country: ${countryFilter}`} 
              size="small" 
              onDelete={() => setCountryFilter('')}
              color="primary"
            />
          )}
          {sizeFilter && (
            <Chip 
              label={`Size: ${sizeFilter}`} 
              size="small" 
              onDelete={() => setSizeFilter('')}
              color="secondary"
            />
          )}
        </Box>
      )}

      {/* Map */}
      <Card>
        <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
          {validLocations.length > 0 ? (
            <MapContainer
              center={[20, 0]}
              zoom={2}
              style={{ height: '500px', width: '100%', borderRadius: '8px' }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />
              <FitBounds locations={validLocations} />
              {filteredFranchises.map((franchise) => {
                if (!franchise.latitude || !franchise.longitude) return null
                const sales = salesMap.get(franchise.franchiseId)
                const revenue = sales?.totalRevenue ?? 0
                const transactions = sales?.transactionCount ?? 0
                
                // Size based on revenue (min 6, max 20)
                const radius = Math.min(20, Math.max(6, 6 + (revenue / 1000)))
                
                return (
                  <CircleMarker
                    key={franchise.franchiseId}
                    center={[franchise.latitude, franchise.longitude]}
                    radius={radius}
                    pathOptions={{
                      fillColor: COLORS.blue,
                      fillOpacity: 0.7,
                      color: COLORS.cyan,
                      weight: 2,
                    }}
                  >
                    <Popup>
                      <Box sx={{ minWidth: 180 }}>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {franchise.name || `Franchise #${franchise.franchiseId}`}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {franchise.city}, {franchise.country}
                        </Typography>
                        <Box sx={{ borderTop: '1px solid #eee', pt: 1, mt: 1 }}>
                          <Typography variant="body2">
                            <strong>Size:</strong> {franchise.size || 'N/A'}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Transactions:</strong> {transactions.toLocaleString()}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Revenue:</strong> ${revenue.toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>
                    </Popup>
                  </CircleMarker>
                )
              })}
            </MapContainer>
          ) : (
            <Box display="flex" justifyContent="center" alignItems="center" height={400}>
              <Typography color="text.secondary">
                No locations match the current filters
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Legend */}
      <Box mt={2} display="flex" alignItems="center" gap={3}>
        <Typography variant="caption" color="text.secondary">
          Circle size represents revenue
        </Typography>
        <Box display="flex" alignItems="center" gap={1}>
          <Box 
            sx={{ 
              width: 12, 
              height: 12, 
              borderRadius: '50%', 
              bgcolor: COLORS.blue,
              border: `2px solid ${COLORS.cyan}`,
            }} 
          />
          <Typography variant="caption" color="text.secondary">
            Franchise location
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

