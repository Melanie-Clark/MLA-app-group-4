import { render, screen, within } from '@testing-library/react';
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
      { _id: 'Gym', count: 2, duration: 90 },
      { _id: 'Running', count: 1, duration: 30 },
      { _id: 'Yoga', count: 1, duration: 20 },
    ],
  });

  render(
    <MemoryRouter>
      <Dashboard currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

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

test('populates summary cards using only activities from the current week', async () => {
  const today = new Date();
  const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());
  const nextWeekStart = new Date(weekStart);
  nextWeekStart.setDate(nextWeekStart.getDate() + 7);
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
  const weeklyActivities = Array.from({ length: today.getDay() + 1 }, (_, index) => {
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
      expectedDurationByDayCount[today.getDay()],
      {},
      { timeout: 5000 }
    )
  ).toBeInTheDocument();
  expect(
    screen.getByText(`${today.getDay() + 1} ${today.getDay() + 1 === 1 ? 'day' : 'days'}`)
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
