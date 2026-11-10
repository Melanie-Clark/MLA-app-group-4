import { useState } from 'react';
import axios from 'axios';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '../theme/theme';
import {
  Box,
  Button,
  Paper,
  Stack,
  Typography,
  TextField,
  Link,
  Alert,
} from '@mui/material';
import {
  FitnessCenter,
  BarChart,
  CalendarMonth,
  Bolt,
} from '@mui/icons-material';
import logo from '../img/CFG_logo.png';
import Signup from './signup';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [signupOpen, setSignupOpen] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        username,
        password,
      });

      if (response.status === 200) {
        onLogin?.(username);
      } else {
        setError('Invalid credentials');
      }
    } catch (err) {
      setError(
        typeof err.response?.data === 'string'
          ? err.response.data
          : 'Unable to reach the login service.'
      );
    }
  };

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
                [FitnessCenter, 'Track your activity'],
                [BarChart, 'See your progress'],
                [CalendarMonth, 'Build healthy habits'],
                [Bolt, 'Train with purpose'],
              ].map(([Icon, text]) => (
                <Stack
                  key={text}
                  direction="row"
                  spacing={2}
                  alignItems="center"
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
                Welcome back
              </Typography>

              <Typography
                sx={{
                  fontSize: '15px',
                  color: '#666666',
                  mt: 0.5,
                }}
              >
                Log in to your account
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleLogin}>
              <Stack spacing={2}>
                {error && <Alert severity="error">{error}</Alert>}
                <TextField
                  label="Username"
                  placeholder="Enter Username"
                  variant="outlined"
                  fullWidth
                  size="small"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                  sx={inputStyles}
                />
                <TextField
                  label="Password"
                  placeholder="Enter password"
                  type="password"
                  variant="outlined"
                  fullWidth
                  size="small"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                  sx={inputStyles}
                />

                <Typography
                  align="right"
                  sx={{
                    fontSize: '14px',
                    mt: 1,
                  }}
                >
                  <Link
                    href="/forgot-password"
                    underline="none"
                    sx={{
                      color: '#EC4099',
                      fontWeight: 600,
                    }}
                  >
                    Forgot password?
                  </Link>
                </Typography>

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  sx={{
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
                  }}
                >
                  Log in
                </Button>
                <Typography
                  align="center"
                  sx={{
                    fontSize: '14px',
                    color: '#666',
                  }}
                >
                  Don't have an account?{' '}
                  <Link
                    component="button"
                    type="button"
                    onClick={() => setSignupOpen(true)}
                    underline="none"
                    sx={{
                      color: '#EC4099',
                      fontWeight: 600,
                    }}
                  >
                    Sign up
                  </Link>
                </Typography>


                <Button
                  type="button"
                  variant="outlined"
                  fullWidth
                  onClick={() => setSignupOpen(true)}
                  sx={{
                    height: 41,
                    borderColor: '#FF9ACB',
                    color: '#EC4099',
                    textTransform: 'none',
                    fontSize: '14px',
                    fontWeight: 600,
                    letterSpacing: '0.3px',
                    borderRadius: '6px',
                    '&:hover': {
                      borderColor: '#EC4099',
                      bgcolor: '#FFF5FA',
                    },
                  }}
                >
                  Create an account
                </Button>
              </Stack>
            </Box>
          </Paper>
        </Box>
      </Stack>
      <Signup
        key={signupOpen ? 'open' : 'closed'}
        open={signupOpen}
        onClose={() => setSignupOpen(false)}
        onSignup={(registeredUsername) => {
          setSignupOpen(false);
          onLogin?.(registeredUsername);
        }}
      />
    </ThemeProvider>
  );
}

const inputStyles = {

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