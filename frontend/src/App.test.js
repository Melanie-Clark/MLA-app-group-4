import { render, screen } from '@testing-library/react';
import App from './App';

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
