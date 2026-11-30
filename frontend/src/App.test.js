import { fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import { getActivityBreakdown, getRecentExercises } from './api';
import App from './App';

const EMPTY_ACTIVITIES_MESSAGE =
  'No activities yet. Log your first activity to see it here.';

const signInSession = (username) => {
  sessionStorage.setItem('isLoggedIn', 'true');
  sessionStorage.setItem('currentUser', username);
};

const expectEmptyActivities = async () => {
  expect(await screen.findByText(EMPTY_ACTIVITIES_MESSAGE)).toBeInTheDocument();
};

beforeEach(() => {
  getRecentExercises.mockResolvedValue({ data: [] });
  getActivityBreakdown.mockResolvedValue({ data: [] });
});

afterEach(() => {
  sessionStorage.clear();
  jest.clearAllMocks();
  window.history.replaceState(null, '', '/');
});

// Mock Axios to prevent Jest from loading its ES module
jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    create: jest.fn(() => ({
      get: jest.fn().mockResolvedValue({ data: [] }),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    })),
  },
}));

jest.mock('./api', () => ({
  logActivity: jest.fn(),
  getRecentExercises: jest.fn(() => new Promise(() => {})),
  getActivityBreakdown: jest.fn(() => new Promise(() => {})),
}));

test('renders MLA Fitness App title', () => {
  render(<App />);
  const linkElement = screen.getByText('MLA Fitness App');
  expect(linkElement).toBeInTheDocument();
});

test('shows the signed-in user and dashboard navigation', async () => {
  signInSession('Ada');

  render(<App />);

  expect(screen.getByRole('heading', { name: /Ada/ })).toBeInTheDocument();
  expect(screen.getByText('Hi, Ada')).toBeInTheDocument();
  expect(screen.getByText('Today')).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Dashboard', exact: true })).toHaveAttribute('href', '/dashboard');
  expect(screen.getByRole('link', { name: 'Log Activity', exact: true })).toHaveAttribute('href', '/logActivity');
  await expectEmptyActivities();
});

test('opens logout confirmation from the username dropdown', async () => {
  signInSession('tester');

  render(<App />);

  await expectEmptyActivities();
  fireEvent.click(screen.getByRole('button', { name: 'tester account menu' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Logout' }));

  expect(screen.getByRole('heading', { name: 'Log out?' })).toBeInTheDocument();
  expect(screen.getByText('Are you sure you want to log out?')).toBeInTheDocument();
});

test('navigates to the dashboard after a successful login', async () => {
  window.history.replaceState(null, '', '/login');
  axios.post.mockResolvedValue({ status: 200 });

  render(<App />);

  fireEvent.change(screen.getByLabelText('Username'), {
    target: { value: 'tester' },
  });
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'password' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

  expect(
    await screen.findByRole('heading', { name: /tester/ })
  ).toBeInTheDocument();
  await expectEmptyActivities();
  expect(window.location.pathname).toBe('/dashboard');
});

test('stores the analytics token returned by login', async () => {
  window.history.replaceState(null, '', '/login');
  axios.post.mockResolvedValue({
    status: 200,
    data: { message: 'User authenticated', username: 'tester', token: 'jwt-token' },
  });

  render(<App />);

  fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'tester' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

  expect(await screen.findByRole('heading', { name: /tester/ })).toBeInTheDocument();
  expect(sessionStorage.getItem('authToken')).toBe('jwt-token');
});
