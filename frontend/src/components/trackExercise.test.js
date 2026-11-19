import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { trackExercise } from '../api';
import TrackExercise from './trackExercise';

jest.mock('../api', () => ({
  trackExercise: jest.fn(),
}));

test('submits the selected activity using the existing activity type and duration data', async () => {
  trackExercise.mockResolvedValue({ data: {} });

  const { container } = render(
    <MemoryRouter>
      <TrackExercise currentUser="Ada" onLogout={jest.fn()} />
    </MemoryRouter>
  );

  expect(container.querySelector('.track-exercise-date-icon')).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Date' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Strength Weightlifting' }));
  fireEvent.change(screen.getByLabelText('Description'), {
    target: { value: 'Lower body session' },
  });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Duration (hours)' }), {
    target: { value: '1' },
  });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Duration (minutes)' }), {
    target: { value: '15' },
  });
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
  const customActivityField = await screen.findByRole('textbox', {
    name: 'Custom activity type',
  });
  fireEvent.change(customActivityField, { target: { value: 'Yoga' } });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Duration (minutes)' }), {
    target: { value: '30' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save Activity' }));

  await waitFor(() => expect(trackExercise).toHaveBeenCalledTimes(1));
  expect(trackExercise.mock.calls[0][0]).toMatchObject({
    username: 'Ada',
    exerciseType: 'Yoga',
    duration: 30,
  });
});
