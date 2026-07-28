import { createTheme } from '@mui/material/styles';
import { brandColors, brandGradients, brandShadows } from '@/app/designTokens';

export const appTheme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'light',
    primary: {
      main: '#4F46E5',
      light: '#6366F1',
      dark: '#3730A3',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#7C3AED',
      light: '#A78BFA',
      dark: '#5B21B6',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F1F5F9',
      paper: '#FFFFFF',
    },
    text: {
      primary: brandColors.slate900,
      secondary: brandColors.slate600,
    },
    divider: '#E2E8F0',
    error: {
      main: '#DC2626',
    },
    success: {
      main: '#059669',
    },
    warning: {
      main: '#D97706',
      light: '#FEF3C7',
    },
  },
  typography: {
    fontFamily: '"IBM Plex Sans", "Segoe UI", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.02em', color: brandColors.slate900 },
    h2: { fontWeight: 700, letterSpacing: '-0.02em', color: brandColors.slate900 },
    h3: { fontWeight: 700, letterSpacing: '-0.015em', color: brandColors.slate900 },
    h4: { fontWeight: 700, letterSpacing: '-0.01em', color: brandColors.slate900 },
    h5: { fontWeight: 600, color: brandColors.slate900 },
    h6: { fontWeight: 600, color: brandColors.slate900 },
    subtitle1: { fontWeight: 500 },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F1F5F9',
          backgroundImage:
            'radial-gradient(circle at 0% 0%, rgba(99,102,241,0.06), transparent 42%), radial-gradient(circle at 100% 100%, rgba(124,58,237,0.05), transparent 38%)',
          minHeight: '100vh',
        },
        // Autofill do navegador (Chrome/Edge) — remove o azul/amarelo padrão
        'input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus, input:-webkit-autofill:active, textarea:-webkit-autofill, select:-webkit-autofill':
          {
            WebkitBoxShadow: `0 0 0 1000px ${brandColors.slate50} inset !important`,
            WebkitTextFillColor: `${brandColors.slate900} !important`,
            caretColor: brandColors.slate900,
            transition: 'background-color 99999s ease-out 0s',
          },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 600,
        },
        contained: {
          color: '#FFFFFF',
          '&:hover': {
            color: '#FFFFFF',
          },
          '&.Mui-disabled': {
            color: 'rgba(255, 255, 255, 0.85)',
            opacity: 0.55,
          },
        },
        containedPrimary: {
          background: brandGradients.primary,
          backgroundImage: brandGradients.primary,
          color: '#FFFFFF',
          boxShadow: brandShadows.button,
          '&:hover': {
            background: brandGradients.primaryHover,
            backgroundImage: brandGradients.primaryHover,
            color: '#FFFFFF',
            boxShadow: '0 14px 32px rgba(79,70,229,0.36)',
          },
          '&.Mui-disabled': {
            background: brandGradients.primary,
            backgroundImage: brandGradients.primary,
            color: 'rgba(255, 255, 255, 0.85)',
          },
        },
        containedSecondary: {
          background: brandGradients.primaryHover,
          backgroundImage: brandGradients.primaryHover,
          color: '#FFFFFF',
          '&:hover': {
            color: '#FFFFFF',
          },
          '&.Mui-disabled': {
            color: 'rgba(255, 255, 255, 0.85)',
          },
        },
        outlinedPrimary: {
          color: brandColors.indigo,
          borderColor: 'rgba(99, 102, 241, 0.45)',
          '&:hover': {
            borderColor: brandColors.indigo,
            backgroundColor: 'rgba(99, 102, 241, 0.06)',
            color: '#3730A3',
          },
        },
        textPrimary: {
          color: brandColors.indigo,
          '&:hover': {
            backgroundColor: 'rgba(99, 102, 241, 0.06)',
            color: '#3730A3',
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: 16,
          border: '1px solid',
          borderColor: brandColors.slate200,
          boxShadow: brandShadows.card,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: '1px solid',
          borderColor: brandColors.slate200,
          boxShadow: brandShadows.card,
          transition: 'box-shadow 0.2s ease, transform 0.2s ease',
          '&:hover': {
            boxShadow: brandShadows.cardHover,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: brandColors.slate50,
          '& fieldset': { borderColor: brandColors.slate200 },
          '&:hover fieldset': { borderColor: '#CBD5E1' },
          '&.Mui-focused fieldset': { borderColor: brandColors.indigo },
        },
        input: {
          '&:-webkit-autofill': {
            WebkitBoxShadow: `0 0 0 1000px ${brandColors.slate50} inset`,
            WebkitTextFillColor: brandColors.slate900,
            caretColor: brandColors.slate900,
            transition: 'background-color 99999s ease-out 0s',
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            fontWeight: 600,
            color: brandColors.slate600,
            fontSize: '0.8125rem',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            backgroundColor: brandColors.slate50,
            borderBottom: `1px solid ${brandColors.slate200}`,
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-child td': { borderBottom: 0 },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: brandColors.slate200,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          borderRadius: 8,
        },
        outlined: {
          borderColor: brandColors.slate200,
        },
        colorPrimary: {
          background: 'rgba(99,102,241,0.1)',
          color: '#4338CA',
          borderColor: 'rgba(99,102,241,0.25)',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 14,
          boxShadow: '0 16px 48px rgba(15,23,42,0.12)',
          border: `1px solid ${brandColors.slate200}`,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          boxShadow: '0 24px 64px rgba(15,23,42,0.16)',
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: brandColors.slate200,
        },
      },
    },
  },
});

export { brandColors, brandGradients, brandShadows } from '@/app/designTokens';
