import axios from 'axios';
import { getWeeklyStats } from './api';

jest.mock('axios', () => {
  const clients = [];
  return {
    __esModule: true,
    default: {
      clients,
      create: jest.fn((config) => {
        const client = { config, get: jest.fn(), post: jest.fn() };
        clients.push(client);
        return client;
      }),
    },
  };
});

const analyticsClient = () => axios.clients.find((client) => client.config.baseURL.endsWith(':5050'));

afterEach(() => {
  sessionStorage.clear();
});

test('getWeeklyStats sends the login token to the analytics service', () => {
  sessionStorage.setItem('authToken', 'jwt-token');

  getWeeklyStats('2026-11-29', '2026-12-05');

  expect(analyticsClient().get).toHaveBeenLastCalledWith('/stats/weekly/', {
    params: { start: '2026-11-29', end: '2026-12-05' },
    headers: { Authorization: 'Bearer jwt-token' },
  });
});

test('getWeeklyStats sends no Authorization header when there is no token', () => {
  getWeeklyStats('2026-11-29', '2026-12-05');

  expect(analyticsClient().get).toHaveBeenLastCalledWith('/stats/weekly/', {
    params: { start: '2026-11-29', end: '2026-12-05' },
    headers: {},
  });
});
