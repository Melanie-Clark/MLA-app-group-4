import { useState } from 'react';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { 
  USERNAME_MIN_LENGTH, 
  USERNAME_MAX_LENGTH, 
  PASSWORD_MIN_LENGTH, 
  PASSWORD_MAX_LENGTH } from '../constants/validations';

export default function Signup({ open, onClose, onSignup }) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await axios.post(
        'http://localhost:8080/api/auth/signup',
        formData
      );

      if (response.data === 'User registered successfully!') {
        // Signup doesn't issue a token, so log in straight away to get one for the analytics API
        const loginResponse = await axios.post('http://localhost:8080/api/auth/login', {
          username: formData.username,
          password: formData.password,
        });
        onSignup(loginResponse.data?.username || formData.username, loginResponse.data?.token);
      } else {
        setError(
          typeof response.data === 'string'
            ? response.data
            : 'Unable to create your account.'
        );
      }
    } catch (err) {
      setError(
        typeof err.response?.data === 'string'
          ? err.response.data
          : 'Registration failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="signup-title"
      slotProps={{
        paper: {
          sx: {
            borderRadius: '14px',
            backgroundColor: '#FFFFFF',
            backgroundImage: 'none',
            p: { xs: 1, sm: 2 },
          },
        },
      }}
    >
      <DialogTitle
        id="signup-title"
        sx={{
          textAlign: 'center',
          fontSize: 28,
          fontWeight: 700,
          pb: 0.5,
        }}
      >
        Create an account
      </DialogTitle>

      <DialogContent>
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: 15,
            color: '#666666',
            mb: 3,
          }}
        >
          Start your fitness journey
        </Typography>

        <Box component="form" onSubmit={handleSignup}>
          <Stack spacing={2} sx={inputStyles}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              autoFocus
              required
              fullWidth
              size="small"
              label="Username"
              placeholder="Enter username"
              name="username"
              autoComplete="username"
              value={formData.username}
              onChange={handleInputChange}
              disabled={submitting}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: {
                  minLength: USERNAME_MIN_LENGTH,
                  maxLength: USERNAME_MAX_LENGTH,
                },
              }}
            />

            <TextField
              autoFocus
              required
              fullWidth
              size="small"
              label="Email"
              placeholder="Enter email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleInputChange}
              disabled={submitting}
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <TextField
              required={true}
              fullWidth
              size="small"
              label="Password"
              placeholder="Enter password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleInputChange}
              disabled={submitting}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: {
                  minLength: PASSWORD_MIN_LENGTH,
                  maxLength: PASSWORD_MAX_LENGTH,
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={submitting}
              sx={{
                height: 41,
                backgroundColor: '#EC4099',
                color: '#FFFFFF',
                textTransform: 'none',
                fontSize: 14,
                fontWeight: 600,
                borderRadius: '6px',
                '&:hover': { backgroundColor: '#D92D86' },
              }}
            >
              {submitting ? 'Creating account…' : 'Sign up'}
            </Button>

            <Button
              type="button"
              onClick={onClose}
              disabled={submitting}
              sx={{ color: '#EC4099', textTransform: 'none' }}
            >
              Already have an account? Log in
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

const inputStyles = {
  '& .MuiOutlinedInput-root': {
    backgroundColor: '#FFFFFF',
    borderRadius: '4px',
    fontSize: '13px',
    '& fieldset': { borderColor: '#00000021' },
    '&:hover fieldset': { borderColor: '#FF9ACB' },
    '&.Mui-focused fieldset': { borderColor: '#FF9ACB' },
  },
  '& .MuiOutlinedInput-input': {
    boxSizing: 'border-box',
    height: 48,
  },
  '& .MuiInputLabel-root': {
    fontSize: '12px',
    color: '#666666',
  },
  '& .MuiInputLabel-shrink': {
    backgroundColor: '#FFFFFF',
    px: 0.5,
  },
};
