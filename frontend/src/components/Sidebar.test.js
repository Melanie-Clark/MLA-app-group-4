import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Sidebar from './Sidebar';

test('renders navigation links and marks the current route active', () => {

  // Simulates the user currently being on the Log Activity page
  render(
    <MemoryRouter initialEntries={['/logActivity']}>
      <Sidebar />
    </MemoryRouter>
  );

  const navigation = screen.getByRole('navigation', { name: 'Main navigation' });

  expect(screen.getByRole('link', { name: 'Code First Girls logo' })).toHaveAttribute(
    'href',
    '/dashboard'
  );
  expect(within(navigation).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
    'href',
    '/dashboard'
  );
  expect(within(navigation).getByRole('link', { name: 'Log Activity' })).toHaveAttribute(
    'href',
    '/logActivity'
  );
  expect(within(navigation).getByRole('link', { name: 'Journal' })).toHaveAttribute(
    'href',
    '/journal'
  );
});

test('requests logout from the sidebar button', () => {
  const handleRequestLogout = jest.fn();

  render(
    <MemoryRouter>
      <Sidebar handleRequestLogout={handleRequestLogout} />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole('button', { name: 'Logout' }));

  expect(handleRequestLogout).toHaveBeenCalledTimes(1);
});
