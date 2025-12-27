import { createTheme } from '@mui/material/styles';

// Color Palette
export const colors = {
  // Primary Purple Gradient
  primary: {
    main: '#667eea',
    light: '#8b9cee',
    dark: '#4d5fc7',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    gradientReverse: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
  },
  
  // Secondary Pink Gradient (for accents if needed)
  secondary: {
    main: '#f093fb',
    light: '#f5b3fc',
    dark: '#e573f8',
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  },
  
  // Background Gradients
  background: {
    default: '#f5f7fa',
    paper: '#ffffff',
    gradient: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    light: '#f5f7fa',
    dark: '#c3cfe2',
  },
  
  // Text Colors
  text: {
    primary: '#2c3e50',
    secondary: '#34495e',
    muted: '#7f8c8d',
    light: '#95a5a6',
    white: '#ffffff',
  },
  
  // Accent Colors
  accent: {
    star: '#f39c12',
    success: '#2ecc71',
    danger: '#e74c3c',
    info: '#3498db',
  },
  
  // Glassmorphism
  glass: {
    white: 'rgba(255,255,255,0.95)',
    whiteSemi: 'rgba(255,255,255,0.7)',
    whiteLight: 'rgba(255,255,255,0.9)',
    blur: 'blur(10px)',
  },
};

// Create Material-UI Theme
const theme = createTheme({
  palette: {
    primary: {
      main: colors.primary.main,
      light: colors.primary.light,
      dark: colors.primary.dark,
    },
    secondary: {
      main: colors.secondary.main,
      light: colors.secondary.light,
      dark: colors.secondary.dark,
    },
    background: {
      default: colors.background.default,
      paper: colors.background.paper,
    },
    text: {
      primary: colors.text.primary,
      secondary: colors.text.secondary,
    },
    success: {
      main: colors.accent.success,
    },
    error: {
      main: colors.accent.danger,
    },
    info: {
      main: colors.accent.info,
    },
  },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h4: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 700,
    },
    h6: {
      fontWeight: 600,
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
          borderRadius: 8,
          fontWeight: 600,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

export default theme;
