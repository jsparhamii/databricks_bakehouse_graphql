import { useQuery } from '@apollo/client'
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material'
import { GET_FRANCHISES } from '../graphql/queries'

interface Franchise {
  franchiseId: number
  name: string | null
  city: string | null
  district: string | null
  zipcode: string | null
  country: string | null
  size: string | null
  longitude: number | null
  latitude: number | null
  supplierId: number | null
}

export default function StoresTable() {
  const { data, loading, error } = useQuery<{ franchises: Franchise[] }>(GET_FRANCHISES, {
    variables: { limit: 100 },
  })

  const franchises = data?.franchises ?? []

  // Group by country for stats
  const countryCounts = franchises.reduce((acc, f) => {
    if (f.country) {
      acc[f.country] = (acc[f.country] || 0) + 1
    }
    return acc
  }, {} as Record<string, number>)

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
        <CircularProgress size={24} />
      </Box>
    )
  }

  if (error) {
    return (
      <Alert severity="error">
        Error loading data: {error.message}
      </Alert>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box mb={3}>
        <Typography variant="h5" fontWeight={700} color="text.primary">
          Franchises
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Bakehouse franchise locations worldwide
        </Typography>
      </Box>

      {/* Summary Stats */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={6} sm={3}>
          <Card sx={{ bgcolor: 'grey.50' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                Locations
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                {franchises.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ bgcolor: 'grey.50' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                Countries
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                {Object.keys(countryCounts).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ bgcolor: 'grey.50' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                Cities
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                {new Set(franchises.map(f => f.city).filter(Boolean)).size}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ bgcolor: 'grey.50' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                Top Country
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {Object.entries(countryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Country Distribution */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Distribution by Country
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={1}>
            {Object.entries(countryCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([country, count]) => (
                <Chip
                  key={country}
                  label={`${country} (${count})`}
                  size="small"
                  variant="outlined"
                />
              ))}
          </Box>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>City</TableCell>
                <TableCell>District</TableCell>
                <TableCell>Country</TableCell>
                <TableCell>Zipcode</TableCell>
                <TableCell>Size</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {franchises.map((f) => (
                <TableRow key={f.franchiseId} hover>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace" fontSize={12}>
                      {f.franchiseId}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500} fontSize={12}>
                      {f.name ?? '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontSize={12}>
                      {f.city ?? '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary" fontSize={12}>
                      {f.district ?? '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontSize={12}>
                      {f.country ?? '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace" fontSize={12}>
                      {f.zipcode ?? '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={f.size ?? '—'} 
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
      </Card>
    </Box>
  )
}
