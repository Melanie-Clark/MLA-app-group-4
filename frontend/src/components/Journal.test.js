import { render, screen, waitFor } from '@testing-library/react';
import { getWeeklyStats } from '../api';
import Journal from './Journal';

jest.mock('../api', () => ({
  getWeeklyStats: jest.fn(),
}));

afterEach(() => {
  jest.clearAllMocks();
});

test("shows the logged-in user's weekly totals", async () => {
  getWeeklyStats.mockResolvedValue({
    data: { stats: [{ exerciseType: 'Running', totalDuration: 42 }] },
  });

  render(<Journal currentUser="ada" onLogout={jest.fn()} />);

  expect(await screen.findByText('Running - 42 minutes')).toBeInTheDocument();
  expect(getWeeklyStats).toHaveBeenCalledWith(
    expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/)
  );
});

test('logs the user out when the analytics service rejects the token', async () => {
  getWeeklyStats.mockRejectedValue({ response: { status: 401 } });
  const onLogout = jest.fn();

  render(<Journal currentUser="ada" onLogout={onLogout} />);

  await waitFor(() => expect(onLogout).toHaveBeenCalled());
});

test('shows an error when the journal cannot be loaded', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  getWeeklyStats.mockRejectedValue({ response: { status: 500 } });

  render(<Journal currentUser="ada" onLogout={jest.fn()} />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load your journal right now.');
  console.error.mockRestore();
});
