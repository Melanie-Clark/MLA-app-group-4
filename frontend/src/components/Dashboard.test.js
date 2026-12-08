import { fireEvent, render, screen, within } from '@testing-library/react';
import moment from 'moment';
import { MemoryRouter } from 'react-router-dom';
import { getActivityBreakdown, getRecentExercises, getWeeklyExercises } from '../api';
import Dashboard from './Dashboard';

jest.mock('../api', () => ({
  getActivityBreakdown: jest.fn(),
  getRecentExercises: jest.fn(),
  getWeeklyExercises: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test('shows the signed-in user recent activities and activity breakdown', async () => {
  getRecentExercises.mockResolvedValue({
    data: [
      {
        _id: 'activity-oldest',
        date: '2026-10-20T12:00:00.000Z',
        exerciseType: 'Swimming',
        description: 'Older activity',
        duration: 40,
      },
      {
        _id: 'activity-newest',
        date: '2026-10-27T12:00:00.000Z',
        exerciseType: 'Gym',
        description: 'Lower body session',
        duration: 45,
      },
      {
        _id: 'activity-middle',
        date: '2026-10-25T12:00:00.000Z',
        exerciseType: 'Running',
        description: 'Morning run',
        duration: 30,
      },
      {
        _id: 'activity-third',
        date: '2026-10-24T12:00:00.000Z',
        exerciseType: 'Yoga',
        description: 'Yoga class',
        duration: 20,
      },
    ],
  });
  getWeeklyExercises.mockResolvedValue({ data: [] });
  getActivityBreakdown.mockResolvedValue({
    data: [
      { _id: 'Gym', count: 2, duration: 90, duration: 90 },
      { _id: 'Running', count: 1, duration: 30, duration: 30 },
      { _id: 'Yoga', count: 1, duration: 45, duration: 20 },
    ],
  });

  render(
    <MemoryRouter>
      <Dashboard currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  const greeting = screen.getByRole('heading', {
    name: /Good (morning|afternoon|evening), Ada/,
  });
  const dashboardHeader = greeting.closest('.dashboard-welcome');
  expect(dashboardHeader).not.toBeNull();
  expect(greeting).toHaveClass('dashboard-greeting-heading');
  const dashboardTitle = within(dashboardHeader).getByRole('heading', { name: 'Dashboard' });
  expect(dashboardTitle).toBeInTheDocument();
  expect(dashboardTitle).toHaveClass('dashboard-title-heading');

  const recentActivities = await screen.findByRole('list', {
    name: 'Recent activities',
  });
  expect(within(recentActivities).getAllByRole('listitem')).toHaveLength(3);
  expect(screen.getByText('Lower body session')).toBeInTheDocument();
  expect(screen.getByText('Morning run')).toBeInTheDocument();
  expect(screen.getByText('Yoga class')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'View journal' })).toHaveAttribute('href', '/journal');
  expect(screen.queryByText('Older activity')).not.toBeInTheDocument();

  expect(
    await screen.findByRole('heading', { name: 'Activities recorded by type' })
  ).toBeInTheDocument();
  expect(screen.getByText('Activity sessions by type')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Activity breakdown chart' })).toBeInTheDocument();
  expect(await screen.findByText('4', {}, { timeout: 5000 })).toBeInTheDocument();
  expect(screen.getByText('50%')).toBeInTheDocument();
  expect(screen.getAllByText('25%')).toHaveLength(2);
  expect(getRecentExercises).toHaveBeenCalledWith('Ada');
  expect(getActivityBreakdown).toHaveBeenCalledWith('Ada');
});

test('shows a shared placeholder when a recent activity has no description', async () => {
  getRecentExercises.mockResolvedValue({
    data: [
      {
        _id: 'activity-no-description',
        date: '2026-10-27T12:00:00.000Z',
        exerciseType: 'Running',
        description: '',
        duration: 30,
      },
    ],
  });
  getWeeklyExercises.mockResolvedValue({ data: [] });
  getActivityBreakdown.mockResolvedValue({ data: [] });

  render(
    <MemoryRouter>
      <Dashboard currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  const recentActivities = await screen.findByRole('list', {
    name: 'Recent activities',
  });
  expect(within(recentActivities).getByText('-')).toBeInTheDocument();
});

test('shows an explanation tooltip for recent activity', async () => {
  getRecentExercises.mockResolvedValue({ data: [] });
  getWeeklyExercises.mockResolvedValue({ data: [] });
  getActivityBreakdown.mockResolvedValue({ data: [] });

  render(
    <MemoryRouter>
      <Dashboard currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  fireEvent.mouseOver(screen.getByRole('button', { name: 'Recent activity information' }));

  expect(await screen.findByRole('tooltip'))
    .toHaveTextContent('Last 3 activities');
});

test('populates summary cards using only activities from the current week', async () => {
  const today = new Date();
  const isoWeekday = moment(today).isoWeekday();
  const weekStart = moment(today).startOf('isoWeek').toDate();
  const nextWeekStart = moment(weekStart).add(1, 'week').toDate();
  const minutesPerActivity = 15;
  const expectedDurationByDayCount = [
    '15 mins',
    '30 mins',
    '45 mins',
    '1 hour',
    '1 hour 15 mins',
    '1 hour 30 mins',
    '1 hour 45 mins',
  ];
  const weeklyActivities = Array.from({ length: isoWeekday }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    return { date: date.toISOString(), duration: minutesPerActivity };
  });
  const previousWeekDate = new Date(weekStart);
  previousWeekDate.setDate(previousWeekDate.getDate() - 1);
  getWeeklyExercises.mockResolvedValue({
    data: [...weeklyActivities, { date: previousWeekDate.toISOString(), duration: 120 }],
  });
  getRecentExercises.mockResolvedValue({ data: [] });
  getActivityBreakdown.mockResolvedValue({ data: [] });

  render(
    <MemoryRouter>
      <Dashboard currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  expect(
    await screen.findByText(
      expectedDurationByDayCount[isoWeekday - 1],
      {},
      { timeout: 5000 }
    )
  ).toBeInTheDocument();
  expect(
    screen.getByText(`${isoWeekday} ${isoWeekday === 1 ? 'day' : 'days'}`)
  ).toBeInTheDocument();
  expect(getWeeklyExercises).toHaveBeenCalledWith(
    'Ada',
    weekStart.toISOString(),
    nextWeekStart.toISOString()
  );
});

test('formats weekly activity time above two hours as hours and minutes', async () => {
  getWeeklyExercises.mockResolvedValue({
    data: [{ date: new Date().toISOString(), duration: 181 }],
  });
  getRecentExercises.mockResolvedValue({ data: [] });
  getActivityBreakdown.mockResolvedValue({ data: [] });

  render(
    <MemoryRouter>
      <Dashboard currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  expect(await screen.findByText('3 hours 1 min')).toBeInTheDocument();
});

test('formats exactly 60 minutes as one hour', async () => {
  getWeeklyExercises.mockResolvedValue({
    data: [{ date: new Date().toISOString(), duration: 60 }],
  });
  getRecentExercises.mockResolvedValue({ data: [] });
  getActivityBreakdown.mockResolvedValue({ data: [] });

  render(
    <MemoryRouter>
      <Dashboard currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  expect(await screen.findByText('1 hour')).toBeInTheDocument();
});

test('keeps hours aligned and shows zero minutes in the activity breakdown legend', async () => {
  getRecentExercises.mockResolvedValue({ data: [] });
  getWeeklyExercises.mockResolvedValue({ data: [] });
  getActivityBreakdown.mockResolvedValue({
    data: [
      { _id: 'Gym', count: 1, duration: 120 },
      { _id: 'Running', count: 1, duration: 6030 },
      { _id: 'Cycling', count: 1, duration: 61 },
      { _id: 'Swimming', count: 1, duration: 1 },
    ],
  });

  render(
    <MemoryRouter>
      <Dashboard currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  const chart = await screen.findByRole('img', { name: 'Activity breakdown chart' });
  expect(screen.getByText('Activity Types', { selector: 'span' })).toBeInTheDocument();
  expect(screen.getByText('%', { selector: 'span' })).toBeInTheDocument();
  expect(screen.getAllByText('Sessions', { selector: 'span' })).toHaveLength(2);
  expect(screen.getAllByText('25%')).toHaveLength(4);

  fireEvent.click(screen.getByRole('button', { name: 'Time' }));

  expect(screen.getByText('Time', { selector: 'span' })).toHaveStyle({ textAlign: 'right' });
  expect(screen.queryAllByText('Sessions', { selector: 'span' })).toHaveLength(0);
  expect(await screen.findByText('97%')).toBeInTheDocument();
  expect(screen.getByText('2%')).toBeInTheDocument();
  expect(screen.getByText('1%')).toBeInTheDocument();
  expect(screen.getByText('0%')).toBeInTheDocument();
  const centeredTime = await within(chart).findByText('103h 32m');
  expect(centeredTime).toHaveStyle({ fontSize: '1.125rem' });
  expect(centeredTime).toHaveStyle({ minHeight: '2rem' });

  const durationFor = (text) => screen.findByText(
    (_, element) => element.tagName === 'SPAN' && element.textContent.trim() === text
  );
  const twoHourDuration = await durationFor('2h 00m');
  const hundredHourDuration = await durationFor('100h 30m');
  const oneHourDuration = await durationFor('1h 01m');
  const minuteDuration = await durationFor('01m');

  expect(twoHourDuration).toHaveStyle({ gridTemplateColumns: '3ch 1ch 0.5ch 2ch 1ch' });
  expect(hundredHourDuration).toHaveStyle({ gridTemplateColumns: '3ch 1ch 0.5ch 2ch 1ch' });
  expect(hundredHourDuration).toHaveStyle({ justifyContent: 'end' });
  expect(oneHourDuration).toHaveStyle({ gridTemplateColumns: '3ch 1ch 0.5ch 2ch 1ch' });
  expect(minuteDuration).toHaveStyle({ gridTemplateColumns: '3ch 1ch 0.5ch 2ch 1ch' });
});
