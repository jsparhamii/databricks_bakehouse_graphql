import { createTheme } from '@mui/material/styles';

// Glowing Horizon palette
// #FFB343 - Amber/Orange
// #42EAFF - Cyan
// #4272FF - Blue
// #FF7E42 - Coral

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#4272FF', // Blue
      light: '#6B91FF',
      dark: '#2D50CC',
      contrastText: '#fff',
    },
    secondary: {
      main: '#FF7E42', // Coral
      light: '#FF9E6B',
      dark: '#CC6535',
      contrastText: '#fff',
    },
    success: {
      main: '#42EAFF', // Cyan
      light: '#6BEFFF',
      dark: '#35BBCC',
      contrastText: '#000',
    },
    warning: {
      main: '#FFB343', // Amber
      light: '#FFC56B',
      dark: '#CC8F35',
      contrastText: '#000',
    },
    error: {
      main: '#FF7E42', // Coral (reused for error)
    },
    background: {
      default: '#F8FAFC',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1E293B',
      secondary: '#64748B',
    },
    divider: '#E2E8F0',
  },
  typography: {
    fontFamily: '"Inter", "Helvetica Neue", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      color: '#1E293B',
    },
    h2: {
      fontWeight: 700,
      color: '#1E293B',
    },
    h3: {
      fontWeight: 600,
      color: '#1E293B',
    },
    h4: {
      fontWeight: 600,
      color: '#1E293B',
    },
    h5: {
      fontWeight: 600,
      color: '#1E293B',
    },
    h6: {
      fontWeight: 600,
      color: '#1E293B',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.06)',
          border: '1px solid #E2E8F0',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #4272FF 0%, #42EAFF 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #2D50CC 0%, #35BBCC 100%)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          borderRadius: 6,
        },
        colorPrimary: {
          backgroundColor: 'rgba(66, 114, 255, 0.1)',
          color: '#4272FF',
        },
        colorSecondary: {
          backgroundColor: 'rgba(255, 126, 66, 0.1)',
          color: '#FF7E42',
        },
        colorSuccess: {
          backgroundColor: 'rgba(66, 234, 255, 0.15)',
          color: '#0891B2',
        },
        colorWarning: {
          backgroundColor: 'rgba(255, 179, 67, 0.15)',
          color: '#B45309',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          background: 'linear-gradient(90deg, #4272FF, #42EAFF)',
          height: 3,
          borderRadius: 3,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            color: '#4272FF',
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: '#F8FAFC',
            borderBottom: '2px solid #E2E8F0',
            color: '#1E293B',
            fontWeight: 600,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid #F1F5F9',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(66, 114, 255, 0.1)',
          borderRadius: 4,
        },
        bar: {
          background: 'linear-gradient(90deg, #4272FF, #42EAFF)',
          borderRadius: 4,
        },
      },
    },
  },
});

export default theme;
