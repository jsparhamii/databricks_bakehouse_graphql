import { useState } from 'react'
import { Box, Container, Typography } from '@mui/material'
import Dashboard from './components/Dashboard'
import SalesTable from './components/SalesTable'
import StoresTable from './components/StoresTable'
import SchemaExplorer from './components/SchemaExplorer'
import MapView from './components/MapView'
import Header from './components/Header'

type Tab = 'dashboard' | 'sales' | 'stores' | 'map' | 'explorer'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'sales' && <SalesTable />}
        {activeTab === 'stores' && <StoresTable />}
        {activeTab === 'map' && <MapView />}
        {activeTab === 'explorer' && <SchemaExplorer />}
      </Container>
      
      <Box component="footer" sx={{ textAlign: 'center', py: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Bakehouse Analytics • GraphQL + Databricks
        </Typography>
      </Box>
    </Box>
  )
}

export default App
