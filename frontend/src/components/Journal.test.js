import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import moment from 'moment';
import { MemoryRouter } from 'react-router-dom';
import { getRecentExercises, getWeeklyExercises } from '../api';
import Journal from './Journal';

jest.mock('../api', () => ({
  getRecentExercises: jest.fn(),
  getWeeklyExercises: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  getRecentExercises.mockResolvedValue({ data: [] });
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

  const weekStart = moment().startOf('isoWeek');
  const weekEnd = weekStart.clone().endOf('isoWeek');
  const expectedDateRange = weekStart.isSame(weekEnd, 'month')
    ? `${weekStart.format('D')} – ${weekEnd.format('D MMM YYYY')}`
    : `${weekStart.format('D MMM')} – ${weekEnd.format('D MMM YYYY')}`;
  expect(screen.getByText(expectedDateRange)).toBeInTheDocument();
  expect(getWeeklyExercises).toHaveBeenCalledWith(
    'Ada',
    weekStart.toISOString(),
    weekStart.clone().add(1, 'week').toISOString()
  );
});

test('formats journal exercise durations in hours and minutes when appropriate', async () => {
  getWeeklyExercises.mockResolvedValue({
    data: [
      { _id: 'activity-1', duration: 300, exerciseType: 'Gym' },
      { _id: 'activity-2', duration: 120, exerciseType: 'Running' },
      { _id: 'activity-3', duration: 60, exerciseType: 'Yoga' },
    ],
  });

  renderJournal();

  expect(await screen.findByText('5 hours 0 mins')).toBeInTheDocument();
  expect(screen.getByText('2 hours 0 mins')).toBeInTheDocument();
  expect(screen.getByText('1 hour 0 mins')).toBeInTheDocument();
});

test('displays the most recent journal activity first', async () => {
  const weekStart = moment().startOf('isoWeek');
  getWeeklyExercises.mockResolvedValue({
    data: [
      {
        _id: 'activity-oldest',
        date: weekStart.clone().add(1, 'day').toISOString(),
        exerciseType: 'Gym',
        description: 'Oldest session',
      },
      {
        _id: 'activity-newest',
        date: weekStart.clone().add(4, 'days').toISOString(),
        exerciseType: 'Gym',
        description: 'Newest session',
      },
      {
        _id: 'activity-middle',
        date: weekStart.clone().add(2, 'days').toISOString(),
        exerciseType: 'Gym',
        description: 'Middle session',
      },
    ],
  });

  const { container } = renderJournal();

  await screen.findByText('Newest session');
  const activityCards = [...container.querySelectorAll('.journal-exercise-card')];
  expect(activityCards).toHaveLength(3);
  expect(activityCards[0]).toHaveTextContent('Newest session');
  expect(activityCards[1]).toHaveTextContent('Middle session');
  expect(activityCards[2]).toHaveTextContent('Oldest session');
});

test('shows an empty state with a link to log an activity', async () => {
  renderJournal();

  expect(await screen.findByRole('heading', {
    name: 'Your fitness journey starts here!',
  })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  expect(screen.getByText('Log your first workout to track your progress'))
    .toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Log an activity' }))
    .toHaveAttribute('href', '/logActivity');
});

test('shows encouraging copy for an empty week when activities exist', async () => {
  getRecentExercises.mockResolvedValue({
    data: [{ _id: 'activity-1', exerciseType: 'Gym' }],
  });

  renderJournal();

  expect(await screen.findByRole('heading', { name: 'Ready to get moving?' }))
    .toBeInTheDocument();
  expect(screen.getByText('Your next workout starts whenever you are.'))
    .toBeInTheDocument();
  expect(screen.queryByText('Log your first workout to track your progress'))
    .not.toBeInTheDocument();
});

test('uses encouraging copy for an empty previous week', async () => {
  getRecentExercises.mockResolvedValue({
    data: [{ _id: 'activity-1', exerciseType: 'Gym' }],
  });

  renderJournal();

  await screen.findByRole('heading', { name: 'Ready to get moving?' });
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));

  expect(await screen.findByRole('heading', { name: 'Ready to get moving?' }))
    .toBeInTheDocument();
  expect(screen.getByText('Your next workout starts whenever you are.'))
    .toBeInTheDocument();
});

test('enables Next for past weeks and disables it again on the current week', async () => {
  renderJournal();
  await screen.findByRole('heading', { name: 'Your fitness journey starts here!' });

  const nextButton = screen.getByRole('button', { name: 'Next' });
  expect(nextButton).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
  await waitFor(() => expect(getWeeklyExercises).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(nextButton).toBeEnabled());

  fireEvent.click(nextButton);
  await waitFor(() => expect(getWeeklyExercises).toHaveBeenCalledTimes(3));
  await waitFor(() => expect(nextButton).toBeDisabled());
});

test('requests exercises again when navigating to another week', async () => {
  renderJournal();
  await screen.findByRole('heading', { name: 'Your fitness journey starts here!' });

  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));

  await waitFor(() => expect(getWeeklyExercises).toHaveBeenCalledTimes(2));
  const previousWeekStart = moment().startOf('isoWeek').subtract(1, 'week');
  expect(getWeeklyExercises).toHaveBeenLastCalledWith(
    'Ada',
    previousWeekStart.toISOString(),
    previousWeekStart.clone().add(1, 'week').toISOString()
  );
});
