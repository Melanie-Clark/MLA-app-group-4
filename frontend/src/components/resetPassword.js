import { useState } from 'react';
import axios from 'axios';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AuthLayout, { inputStyles, submitButtonStyles, linkStyles } from './authLayout';
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH } from '../constants/validations';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);

    try {
      const response = await axios.post('http://localhost:8080/api/auth/reset-password', { token, password });
      setMessage(response.data);
    } catch (err) {
      setError(
        typeof err.response?.data === 'string'
          ? err.response.data
          : 'Unable to reset your password. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <AuthLayout title="Reset password" subtitle="This reset link is invalid">
        <Stack spacing={2}>
          <Alert severity="error">This reset link is invalid. Please request a new one.</Alert>
          <Button
            component={RouterLink}
            to="/forgot-password"
            variant="contained"
            fullWidth
            sx={submitButtonStyles}
          >
            Request a new reset link
          </Button>
        </Stack>
      </AuthLayout>
    );
  }

  if (message) {
    return (
      <AuthLayout title="Reset password" subtitle="You're all set">
        <Stack spacing={2}>
          <Alert severity="success">{message}</Alert>
          <Button
            component={RouterLink}
            to="/login"
            variant="contained"
            fullWidth
            sx={submitButtonStyles}
          >
            Log in with your new password
          </Button>
        </Stack>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Reset password" subtitle="Choose a new password for your account">
      <Box component="form" onSubmit={handleSubmit}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            required
            fullWidth
            size="small"
            label="New password"
            placeholder="Enter new password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: {
                minLength: PASSWORD_MIN_LENGTH,
                maxLength: PASSWORD_MAX_LENGTH,
              },
            }}
            sx={inputStyles}
          />

          <TextField
            required
            fullWidth
            size="small"
            label="Confirm new password"
            placeholder="Re-enter new password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={submitting}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={inputStyles}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={submitting}
            sx={submitButtonStyles}
          >
            {submitting ? 'Resetting…' : 'Reset password'}
          </Button>

          <Typography align="center" sx={{ fontSize: '14px', color: '#666' }}>
            Link expired?{' '}
            <Link component={RouterLink} to="/forgot-password" underline="none" sx={linkStyles}>
              Request a new one
            </Link>
          </Typography>
        </Stack>
      </Box>
    </AuthLayout>
  );
}
