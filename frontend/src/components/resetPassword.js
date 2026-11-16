import { useState } from 'react';
import { Button, Form, Alert } from 'react-bootstrap';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  PASSWORD_MIN_LENGTH, 
  PASSWORD_MAX_LENGTH } from '../constants/validations';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post('http://localhost:8080/api/auth/reset-password', { token, password });
      setMessage(response.data);
    } catch (err) {
      setError(err.response?.data || 'Failed to reset password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div>
        <Alert variant="danger">This reset link is invalid. Please request a new one.</Alert>
        <Link to="/forgot-password">Request a new reset link</Link>
      </div>
    );
  }

  if (message) {
    return (
      <div>
        <Alert variant="success">{message}</Alert>
        <Link to="/login">Login with your new password</Link>
      </div>
    );
  }

  return (
    <div>
      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Form.Group controlId="formNewPassword">
          <Form.Label>New password</Form.Label>
          <Form.Control
            type="password"
            placeholder="New password"
            value={password}
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={PASSWORD_MAX_LENGTH}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group controlId="formConfirmPassword">
          <Form.Label>Confirm new password</Form.Label>
          <Form.Control
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </Form.Group>

        <Button variant="primary" type="submit" disabled={isSubmitting} style={{ marginTop: '20px' }}>
          Reset password
        </Button>
      </Form>

      <p className="mt-3">
        Link expired? <Link to="/forgot-password">Request a new one</Link>
      </p>
    </div>
  );
};

export default ResetPassword;
