import { fireEvent, render, screen, within } from '@testing-library/react';
import Header from './Header';

test('confirms logout from the account menu', () => {
  const onLogout = jest.fn();

  render(<Header currentUser="tester" onLogout={onLogout} />);

  fireEvent.click(screen.getByRole('button', { name: 'tester account menu' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Logout' }));
  expect(screen.getByRole('heading', { name: 'Log out?' })).toBeInTheDocument();

  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Logout' })
  );
  expect(onLogout).toHaveBeenCalledTimes(1);
});
