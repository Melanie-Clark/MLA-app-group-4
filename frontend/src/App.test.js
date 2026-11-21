import { fireEvent, render, screen, within } from '@testing-library/react';
import axios from 'axios';
import { MemoryRouter } from 'react-router-dom';
import { getActivityBreakdown, getRecentExercises } from './api';
import App from './App';
import NavbarComponent from './components/navbar';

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
  trackExercise: jest.fn(),
  getRecentExercises: jest.fn(() => new Promise(() => {})),
  getActivityBreakdown: jest.fn(() => new Promise(() => {})),
}));

test('renders MLA Fitness App title', () => {
  render(<App />);
  const linkElement = screen.getByText('MLA Fitness App');
  expect(linkElement).toBeInTheDocument();
});

test('shows the signed-in user and dashboard navigation', async () => {
  sessionStorage.setItem('isLoggedIn', 'true');
  sessionStorage.setItem('currentUser', 'Ada');

  render(<App />);

  expect(screen.getByRole('heading', { name: /Ada/ })).toBeInTheDocument();
  expect(screen.getByText('Hi, Ada')).toBeInTheDocument();
  expect(screen.getByText('Today')).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', '/dashboard');
  expect(screen.getByRole('link', { name: 'Track', exact: true })).toHaveAttribute('href', '/trackExercise');
  expect(await screen.findByText('No activities yet. Track your first activity to see it here.'))
    .toBeInTheDocument();
});

test('opens logout confirmation from the username dropdown', async () => {
  sessionStorage.setItem('isLoggedIn', 'true');
  sessionStorage.setItem('currentUser', 'tester');

  render(<App />);

  expect(await screen.findByText('No activities yet. Track your first activity to see it here.'))
    .toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'tester account menu' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Logout' }));

  expect(screen.getByRole('heading', { name: 'Log out?' })).toBeInTheDocument();
  expect(screen.getByText('Are you sure you want to log out?')).toBeInTheDocument();
});

test('confirms logout from the application navigation', () => {
  const onLogout = jest.fn();

  render(
    <MemoryRouter initialEntries={['/statistics']}>
      <NavbarComponent onLogout={onLogout} />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
  expect(screen.getByRole('heading', { name: 'Log out?' })).toBeInTheDocument();

  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Logout' })
  );
  expect(onLogout).toHaveBeenCalledTimes(1);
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
  expect(await screen.findByText('No activities yet. Track your first activity to see it here.'))
    .toBeInTheDocument();
  expect(window.location.pathname).toBe('/dashboard');
});
