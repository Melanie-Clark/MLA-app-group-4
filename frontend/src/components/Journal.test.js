import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import moment from 'moment';
import { MemoryRouter } from 'react-router-dom';
import { getWeeklyExercises } from '../api';
import Journal from './Journal';

jest.mock('../api', () => ({
  getWeeklyExercises: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  getWeeklyExercises.mockResolvedValue({ data: [] });
});

const renderJournal = () => render(
  <MemoryRouter>
    <Journal currentUser="Ada" />
  </MemoryRouter>
);

test('loads exercises for the selected week and displays their details', async () => {
  getWeeklyExercises.mockResolvedValue({
    data: [{
      _id: 'activity-1',
      date: moment().startOf('isoWeek').add(1, 'day').toISOString(),
      duration: 45,
      exerciseType: 'Gym',
      description: 'Lower body session',
    }],
  });

  renderJournal();

  expect(await screen.findByText('Gym')).toBeInTheDocument();
  expect(screen.getByText('Lower body session')).toBeInTheDocument();
  expect(screen.getByText('45 mins')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'View Gym' })).toBeDisabled();

  const weekStart = moment().startOf('isoWeek');
  expect(getWeeklyExercises).toHaveBeenCalledWith(
    'Ada',
    weekStart.toISOString(),
    weekStart.clone().add(1, 'week').toISOString()
  );
});

test('shows an empty state with a link to track an activity', async () => {
  renderJournal();

  expect(await screen.findByRole('heading', {
    name: 'No workouts recorded this week',
  })).toBeInTheDocument();
  expect(screen.getByText('Log your first workout to start tracking your progress.'))
    .toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Track an activity' }))
    .toHaveAttribute('href', '/logActivity');
});

test('requests exercises again when navigating to another week', async () => {
  renderJournal();
  await screen.findByRole('heading', { name: 'No workouts recorded this week' });

  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));

  await waitFor(() => expect(getWeeklyExercises).toHaveBeenCalledTimes(2));
  const previousWeekStart = moment().startOf('isoWeek').subtract(1, 'week');
  expect(getWeeklyExercises).toHaveBeenLastCalledWith(
    'Ada',
    previousWeekStart.toISOString(),
    previousWeekStart.clone().add(1, 'week').toISOString()
  );
});
