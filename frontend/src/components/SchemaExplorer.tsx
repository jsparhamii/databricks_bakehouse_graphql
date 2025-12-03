import { useState } from 'react'
import { useQuery, useLazyQuery } from '@apollo/client'
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Button,
  Chip,
  Tabs,
  Tab,
} from '@mui/material'
import {
  TableChart as TableIcon,
  PlayArrow as PlayIcon,
} from '@mui/icons-material'
import { GET_TABLES, GET_TABLE_INFO, EXECUTE_QUERY } from '../graphql/queries'

interface ColumnInfo {
  name: string
  type: string
  nullable: boolean
  comment: string | null
}

interface TableInfo {
  name: string
  catalog: string
  schemaName: string
  columns: ColumnInfo[]
}

interface QueryResult {
  data: string
  rowCount: number
  columns: string[]
}

export default function SchemaExplorer() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [customQuery, setCustomQuery] = useState('')
  const [activeTab, setActiveTab] = useState(0)

  const { data: tablesData, loading: tablesLoading, error: tablesError } = useQuery<{ tables: string[] }>(GET_TABLES)

  const { data: tableInfoData, loading: tableInfoLoading } = useQuery<{ tableInfo: TableInfo }>(GET_TABLE_INFO, {
    variables: { tableName: selectedTable },
    skip: !selectedTable,
  })

  const [executeQuery, { data: queryResult, loading: queryLoading, error: queryError }] = useLazyQuery<{ executeQuery: QueryResult }>(EXECUTE_QUERY)

  const tables = tablesData?.tables ?? []
  const tableInfo = tableInfoData?.tableInfo

  const handleRunQuery = () => {
    if (customQuery.trim()) {
      executeQuery({ variables: { sql: customQuery } })
    }
  }

  const parsedResults = queryResult?.executeQuery?.data 
    ? JSON.parse(queryResult.executeQuery.data) 
    : []

  return (
    <Box>
      {/* Header */}
      <Box mb={3}>
        <Typography variant="h5" fontWeight={700} color="text.primary">
          Schema Explorer
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Browse table schemas and run SQL queries
        </Typography>
      </Box>

      {/* Tab Navigation */}
      <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ mb: 2 }}>
        <Tab label="Browse Schema" />
        <Tab label="Run Query" />
      </Tabs>

      {activeTab === 0 ? (
        <Grid container spacing={2}>
          {/* Tables List */}
          <Grid item xs={12} md={4}>
            <Card sx={{ height: 'fit-content' }}>
              <CardContent sx={{ py: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Tables
                </Typography>
                {tablesLoading ? (
                  <Box display="flex" justifyContent="center" py={2}>
                    <CircularProgress size={20} />
                  </Box>
                ) : tablesError ? (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    {tablesError.message}
                  </Alert>
                ) : (
                  <List dense disablePadding>
                    {tables.map((table) => (
                      <ListItemButton
                        key={table}
                        selected={selectedTable === table}
                        onClick={() => setSelectedTable(table)}
                        sx={{ borderRadius: 1, py: 0.5 }}
                      >
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <TableIcon fontSize="small" color={selectedTable === table ? 'primary' : 'action'} />
                        </ListItemIcon>
                        <ListItemText 
                          primary={table} 
                          primaryTypographyProps={{ fontSize: 13 }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Table Schema */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent sx={{ py: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  {selectedTable ? `Schema: ${selectedTable}` : 'Select a table'}
                </Typography>
                {!selectedTable ? (
                  <Box textAlign="center" py={4}>
                    <Typography variant="body2" color="text.secondary">
                      Select a table to view its schema
                    </Typography>
                  </Box>
                ) : tableInfoLoading ? (
                  <Box display="flex" justifyContent="center" py={4}>
                    <CircularProgress size={20} />
                  </Box>
                ) : tableInfo ? (
                  <Box>
                    <Box display="flex" gap={1} mb={2}>
                      <Chip label={`Catalog: ${tableInfo.catalog}`} size="small" variant="outlined" />
                      <Chip label={`Schema: ${tableInfo.schemaName}`} size="small" variant="outlined" />
                    </Box>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Column</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Nullable</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {tableInfo.columns.map((col) => (
                            <TableRow key={col.name} hover>
                              <TableCell>
                                <Typography variant="body2" fontFamily="monospace" fontSize={12}>
                                  {col.name}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip 
                                  label={col.type} 
                                  size="small" 
                                  sx={{ 
                                    fontFamily: 'monospace', 
                                    fontSize: 11,
                                    bgcolor: 'primary.main',
                                    color: 'white',
                                    height: 22,
                                  }}
                                />
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" fontSize={12}>
                                  {col.nullable ? 'Yes' : 'No'}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                ) : null}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : (
        <Box>
          {/* Query Editor */}
          <Card sx={{ mb: 2 }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                SQL Query
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                placeholder="SELECT * FROM samples.bakehouse.sales_transactions LIMIT 10"
                variant="outlined"
                size="small"
                sx={{ 
                  mb: 2,
                  '& .MuiInputBase-input': { fontFamily: 'monospace', fontSize: 13 }
                }}
              />
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="caption" color="text.secondary">
                  Queries run directly against Databricks
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={queryLoading ? <CircularProgress size={14} color="inherit" /> : <PlayIcon />}
                  onClick={handleRunQuery}
                  disabled={!customQuery.trim() || queryLoading}
                  disableElevation
                >
                  {queryLoading ? 'Running' : 'Execute'}
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Query Results */}
          {queryError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {queryError.message}
            </Alert>
          )}

          {queryResult?.executeQuery && (
            <Card>
              <CardContent sx={{ py: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Results
                  </Typography>
                  <Chip label={`${queryResult.executeQuery.rowCount} rows`} size="small" />
                </Box>
                {parsedResults.length > 0 ? (
                  <TableContainer sx={{ maxHeight: 350 }}>
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          {queryResult.executeQuery.columns.map((col) => (
                            <TableCell key={col}>{col}</TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {parsedResults.map((row: Record<string, unknown>, i: number) => (
                          <TableRow key={i} hover>
                            {queryResult.executeQuery.columns.map((col) => (
                              <TableCell key={col}>
                                <Typography variant="body2" fontFamily="monospace" fontSize={11}>
                                  {String(row[col] ?? '—')}
                                </Typography>
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
                    No results
                  </Typography>
                )}
              </CardContent>
            </Card>
          )}
        </Box>
      )}
    </Box>
  )
}
