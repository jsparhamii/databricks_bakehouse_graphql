import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Tabs,
  Tab,
  Chip,
} from '@mui/material'
import {
  Dashboard as DashboardIcon,
  Receipt as ReceiptIcon,
  Store as StoreIcon,
  Search as SearchIcon,
  Map as MapIcon,
  Circle as CircleIcon,
} from '@mui/icons-material'

interface HeaderProps {
  activeTab: string
  setActiveTab: (tab: 'dashboard' | 'sales' | 'stores' | 'map' | 'explorer') => void
}

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
  { id: 'sales', label: 'Transactions', icon: <ReceiptIcon /> },
  { id: 'stores', label: 'Franchises', icon: <StoreIcon /> },
  { id: 'map', label: 'Map', icon: <MapIcon /> },
  { id: 'explorer', label: 'Explorer', icon: <SearchIcon /> },
] as const

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  return (
    <AppBar position="sticky" elevation={0} color="inherit">
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box 
            sx={{ 
              width: 40, 
              height: 40, 
              borderRadius: 2,
              background: 'linear-gradient(135deg, #4272FF 0%, #42EAFF 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              boxShadow: '0 2px 8px rgba(66, 114, 255, 0.3)',
            }}
          >
            🥐
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.primary' }}>
              Bakehouse
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>
              Analytics
            </Typography>
          </Box>
        </Box>

        {/* Navigation */}
        <Tabs 
          value={activeTab} 
          onChange={(_, value) => setActiveTab(value)}
          sx={{
            '& .MuiTab-root': {
              minHeight: 56,
              textTransform: 'none',
              fontWeight: 500,
              color: 'text.secondary',
            },
          }}
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.id}
              value={tab.id}
              label={tab.label}
              icon={tab.icon}
              iconPosition="start"
            />
          ))}
        </Tabs>

        {/* Connection Status */}
        <Chip
          icon={<CircleIcon sx={{ fontSize: 8, color: '#42EAFF' }} />}
          label="Connected"
          size="small"
          sx={{ 
            borderColor: '#42EAFF',
            color: '#0891B2',
            bgcolor: 'rgba(66, 234, 255, 0.1)',
          }}
        />
      </Toolbar>
    </AppBar>
  )
}
