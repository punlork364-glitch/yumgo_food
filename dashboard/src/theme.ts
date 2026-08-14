// src/theme.ts
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#E53935',          // YumGo brand color
      light: '#F44336',
      dark: '#C62828',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#1E1E2F',          // YumGo sidebar/dark background
      light: '#2B2B40',
      dark: '#12121D',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F5F5F5',       // Light grey background
      paper: '#FFFFFF',         // White cards
    },
    text: {
      primary: '#212121',
      secondary: '#666666',
    },
    success: {
      main: '#4CAF50',
    },
    error: {
      main: '#F44336',
    },
  },
  typography: {
    fontFamily: "'Inter', system-ui, sans-serif",
    h4: {
      fontWeight: 700,
      color: '#212121',
    },
    h6: {
      fontWeight: 600,
      color: '#212121',
    },
    body1: {
      color: '#666666',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          backgroundImage: 'none',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          backgroundColor: '#F5F5F5',
          color: '#212121',
        },
      },
    },
  },
});
