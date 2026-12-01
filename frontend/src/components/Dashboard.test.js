import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { getActivityBreakdown, getRecentExercises } from '../api';
import Dashboard from './Dashboard';

jest.mock('../api', () => ({
  getActivityBreakdown: jest.fn(),
  getRecentExercises: jest.fn(),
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
  getActivityBreakdown.mockResolvedValue({
    data: [
      { _id: 'Gym', count: 2 },
      { _id: 'Running', count: 1 },
      { _id: 'Yoga', count: 1 },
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
    await screen.findByRole('heading', { name: 'Activity breakdown' })
  ).toBeInTheDocument();
  expect(screen.getByText('% of activity sessions by exercise type')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Activity breakdown chart' })).toBeInTheDocument();
  expect(screen.getByText('50%')).toBeInTheDocument();
  expect(screen.getAllByText('25%')).toHaveLength(2);
  expect(getRecentExercises).toHaveBeenCalledWith('Ada');
  expect(getActivityBreakdown).toHaveBeenCalledWith('Ada');
});
