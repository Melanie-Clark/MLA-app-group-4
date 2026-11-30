import { fireEvent, render, screen } from '@testing-library/react';
import Header from './Header';

test('requests logout from the account menu', () => {
  const handleRequestLogout = jest.fn();

  render(<Header currentUser="tester" handleRequestLogout={handleRequestLogout} />);

  fireEvent.click(screen.getByRole('button', { name: 'tester account menu' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Logout' }));

  expect(handleRequestLogout).toHaveBeenCalledTimes(1);
});
