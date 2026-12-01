import { render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import Statistics from './Statistics';

jest.mock('axios', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

afterEach(() => {
  sessionStorage.clear();
  jest.clearAllMocks();
});

test('requests the current user\'s stats with the bearer token', async () => {
  sessionStorage.setItem('authToken', 'jwt-token');
  axios.get.mockResolvedValue({
    data: { stats: [{ username: 'ada', exercises: [{ exerciseType: 'Running', totalDuration: 42 }] }] },
  });

  render(<Statistics currentUser="ada" onLogout={jest.fn()} />);

  expect(await screen.findByText('Running')).toBeInTheDocument();
  expect(axios.get).toHaveBeenCalledWith('http://localhost:5050/stats/ada', {
    headers: { Authorization: 'Bearer jwt-token' },
  });
});

test('logs the user out when there is no token', () => {
  const onLogout = jest.fn();

  render(<Statistics currentUser="ada" onLogout={onLogout} />);

  expect(onLogout).toHaveBeenCalled();
  expect(axios.get).not.toHaveBeenCalled();
});

test('logs the user out when the token is rejected', async () => {
  sessionStorage.setItem('authToken', 'expired');
  axios.get.mockRejectedValue({ response: { status: 401 } });
  const onLogout = jest.fn();

  render(<Statistics currentUser="ada" onLogout={onLogout} />);

  await waitFor(() => expect(onLogout).toHaveBeenCalled());
});

test('shows a message when access to the stats is forbidden', async () => {
  sessionStorage.setItem('authToken', 'jwt-token');
  axios.get.mockRejectedValue({ response: { status: 403 } });

  render(<Statistics currentUser="ada" onLogout={jest.fn()} />);

  expect(await screen.findByRole('alert')).toHaveTextContent('You can only view your own statistics.');
});
