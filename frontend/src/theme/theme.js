
import { createTheme } from '@mui/material/styles';

const colors = {
  primary: '#DA5597',
  primaryLight: '#FCEDF6',
  loginBackground: '#FAE1EE',
  dashboardBackground: '#FCEDF6',
  white: '#FFFFFF',
  textPrimary: '#1F1F1F',
  textSecondary: '#666666',
  border: '#E5E5E5',
};

const theme = createTheme({
  palette: {
    mode: 'light',

    primary: {
      main: colors.primary,
      light: colors.primaryLight,
      contrastText: colors.white,
    },

    background: {
      default: colors.dashboardBackground,
      paper: colors.white,
    },

    text: {
      primary: colors.textPrimary,
      secondary: colors.textSecondary,
    },

    divider: colors.border,
  },

  typography: {
    fontFamily: 'Inter, Barlow, sans-serif',

    h1: {
      fontSize: '28px',
      fontWeight: 700,
      textAlign: 'center',
    },

    h2: {
      fontSize: '15px',
      fontWeight: 400,
      textAlign: 'center',
    },

    h3: {
      fontSize: '1.25rem',
      fontWeight: 600,
    },

    body1: {
      fontSize: '1rem',
    },

    body2: {
      fontSize: '0.875rem',
    },

    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },

  spacing: 8,

  shape: {
    borderRadius: 10,
  },

  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },

      styleOverrides: {
        root: {
          borderRadius: 6,
          padding: '10px 20px',
          textTransform: 'none',
        },

        containedPrimary: {
          '&:hover': {
            backgroundColor: '#C34585',
          },
        },
      },
    },

    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },

      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 6,
            backgroundColor: colors.white,
          },
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: colors.white,
          boxShadow: 'none',
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 12,
        },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: colors.primaryLight,
          },
        },
      },
    },
  },
});

export { colors };
export default theme;
