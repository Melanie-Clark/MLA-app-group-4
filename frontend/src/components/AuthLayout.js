import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '../theme/theme';
import { Box, Paper, Stack, Typography } from '@mui/material';
import {
  FitnessCenter,
  BarChart,
  CalendarMonth,
  Bolt,
} from '@mui/icons-material';
import logo from '../img/CFG_logo.png';

// Shared split-screen layout for the login, forgot password and reset password pages
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Stack
        component="main"
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          width: '100%',
          minHeight: '100vh',
          textAlign: 'center',
          m: 0,
          p: 0,
          boxSizing: 'border-box',
        }}
      >
        {/* LEFT SIDE */}
        <Box
          sx={{
            width: { xs: '100%', md: '40%' },
            boxSizing: 'border-box',
            bgcolor: '#FFEDF6',
            px: 3,
            py: 4,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {/* CONTENT WRAPPER */}
          <Box sx={{ width: '100%', maxWidth: 320, textAlign: 'left' }}>
            <Box
              component="img"
              src={logo}
              alt="Code First Girls"
              sx={{
                width: 90,
                height: 'auto',
                display: 'block',
                mb: 5,
                mt: 6,
              }}
            />

            <Typography sx={{ fontSize: 30, fontWeight: 700, mb: 1 }}>
              MLA Fitness App
            </Typography>

            <Typography
              sx={{ fontSize: 18, fontWeight: 600, color: '#EC4099', mb: 1 }}
            >
              Track. Train. Progress.
            </Typography>

            <Typography sx={{ maxWidth: 260, mb: 5 }}>
              A fitness tracker built by women, for women.
            </Typography>

            <Stack spacing={2.5}>
              {[
                [FitnessCenter, 'Log your activity'],
                [Bolt, 'Train with purpose'],
                [BarChart, 'Track your progress'],
                [CalendarMonth, 'Build healthy habits'],
              ].map(([Icon, text]) => (
                <Stack
                  key={text}
                  direction="row"
                  spacing={2}
                  sx={{ alignItems: 'center' }}
                >
                  <Icon sx={{ color: '#EC4099' }} />
                  <Typography>{text}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        </Box>

        {/* RIGHT SIDE */}
        <Box
          sx={{
            width: { xs: '100%', md: '60%' },
            minWidth: 0,
            bgcolor: '#FFE3F1',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            p: 3,
            boxSizing: 'border-box',
          }}
        >
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              maxWidth: 370,
              borderRadius: '14px',
              p: 4,
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 2.5 }}>
              <Typography
                variant="h1"
                sx={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '28px',
                  fontWeight: 700,
                  lineHeight: '30px',
                  letterSpacing: '0.15px',
                  color: '#000000',
                }}
              >
                {title}
              </Typography>

              <Typography
                sx={{
                  fontSize: '15px',
                  color: '#666666',
                  mt: 0.5,
                }}
              >
                {subtitle}
              </Typography>
            </Box>

            {children}
          </Paper>
        </Box>
      </Stack>
    </ThemeProvider>
  );
}

export const inputStyles = {

  '& .MuiOutlinedInput-root': {
    backgroundColor: '#FFFFFF',
    height: 48,
    borderRadius: '4px',
    fontSize: '13px',
    '& fieldset': {
      borderColor: '#00000021',
    },
    '&:hover fieldset': {
      borderColor: '#FF9ACB',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#FF9ACB',
    },
  },
  '& .MuiInputLabel-root': {
    fontSize: '12px',
    color: '#666',
  },
  '& .MuiInputLabel-shrink': {
    bgcolor: '#fff',
    px: 0.5,
  },
};

export const submitButtonStyles = {
  mt: '18px !important',
  mb: '4px',
  height: 41,
  backgroundColor: '#EC4099',
  color: '#FFFFFF',
  textTransform: 'none',
  fontSize: '14px',
  fontWeight: 600,
  borderRadius: '6px',
  boxShadow: '0 2px 3px #0003',
  '&:hover': {
    backgroundColor: '#D92D86',
  },
};

export const linkStyles = {
  color: '#EC4099',
  fontWeight: 600,
};
