import { render, screen } from '@testing-library/react';
import App from './App';

afterEach(() => sessionStorage.clear());

// Mock Axios to prevent Jest from loading its ES module
jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    create: jest.fn(),
  },
}));

test('renders MLA Fitness App title', () => {
  render(<App />);
  const linkElement = screen.getByText('MLA Fitness App');
  expect(linkElement).toBeInTheDocument();
});

test('shows the signed-in user and dashboard navigation', () => {
  sessionStorage.setItem('isLoggedIn', 'true');
  sessionStorage.setItem('currentUser', 'Ada');

  render(<App />);

  expect(screen.getByRole('heading', { name: /Ada/ })).toBeInTheDocument();
  expect(screen.getByText('Today')).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Track', exact: true })).toHaveAttribute('href', '/trackExercise');
});
