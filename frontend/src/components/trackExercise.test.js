import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { trackExercise } from '../api';
import TrackExercise from './trackExercise';

jest.mock('../api', () => ({
  trackExercise: jest.fn(),
}));

const chooseDuration = (label, value, max) => {
  const select = screen.getByLabelText(label);
  expect(select.options).toHaveLength(max + 1);
  expect(select.options[0].value).toBe('0');
  expect(select.options[max].value).toBe(String(max));
  fireEvent.change(select, { target: { value: String(value) } });
};

test('submits the selected activity using the existing activity type and duration data', async () => {
  trackExercise.mockResolvedValue({ data: {} });

  const { container } = render(
    <MemoryRouter>
      <TrackExercise currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  expect(container.querySelector('.track-exercise-date-icon')).toBeInTheDocument();
  expect(screen.getByLabelText('Date')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Strength Weightlifting' }));
  fireEvent.change(screen.getByLabelText('Description'), {
    target: { value: 'Lower body session' },
  });
  chooseDuration('Duration (hours)', 1, 23);
  chooseDuration('Duration (minutes)', 15, 59);
  fireEvent.click(screen.getByRole('button', { name: 'Save Activity' }));

  await waitFor(() => expect(trackExercise).toHaveBeenCalledTimes(1));
  const [submittedActivity] = trackExercise.mock.calls[0];
  expect(submittedActivity).toMatchObject({
    username: 'Ada',
    exerciseType: 'Gym',
    description: 'Lower body session',
    duration: 75,
  });
  expect(submittedActivity.date).toBeInstanceOf(Date);
});

test('opens a custom activity field and submits the entered activity type', async () => {
  trackExercise.mockResolvedValue({ data: {} });

  render(
    <MemoryRouter>
      <TrackExercise currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole('button', { name: 'Other Custom' }));
  const customActivityField = await screen.findByLabelText('Custom activity type');
  fireEvent.change(customActivityField, { target: { value: 'Yoga' } });
  chooseDuration('Duration (minutes)', 30, 59);
  fireEvent.click(screen.getByRole('button', { name: 'Save Activity' }));

  await waitFor(() => expect(trackExercise).toHaveBeenCalledTimes(1));
  expect(trackExercise.mock.calls[0][0]).toMatchObject({
    username: 'Ada',
    exerciseType: 'Yoga',
    duration: 30,
  });
});
