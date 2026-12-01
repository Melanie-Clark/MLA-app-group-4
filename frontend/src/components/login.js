import { useState } from 'react';
import axios from 'axios';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Stack,
  Typography,
  TextField,
  Link,
  Alert,
} from '@mui/material';
import AuthLayout, { inputStyles, submitButtonStyles, linkStyles } from './authLayout';
import Signup from './signup';

export default function Login({ onLogin }) {
  const navigate = useNavigate();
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
        onLogin?.(response.data?.username || username, response.data?.token);
        navigate('/dashboard', { replace: true });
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
    <AuthLayout title="Welcome back" subtitle="Log in to your account">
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
              component={RouterLink}
              to="/forgot-password"
              underline="none"
              sx={linkStyles}
            >
              Forgot password?
            </Link>
          </Typography>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={submitButtonStyles}
          >
            Log in
          </Button>
          <Typography
            align="center"
            sx={{
              fontSize: '14px',
              color: '#666',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            Don't have an account?
            <Link
              component="button"
              type="button"
              onClick={() => setSignupOpen(true)}
              underline="none"
              sx={linkStyles}
            >
              Sign up
            </Link>
          </Typography>
        </Stack>
      </Box>
      <Signup
        key={signupOpen ? 'open' : 'closed'}
        open={signupOpen}
        onClose={() => setSignupOpen(false)}
        onSignup={(registeredUsername, token) => {
          setSignupOpen(false);
          onLogin?.(registeredUsername, token);
          navigate('/dashboard', { replace: true });
        }}
      />
    </AuthLayout>
  );
}
