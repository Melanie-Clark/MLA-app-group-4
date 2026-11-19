const Exercise = require('../models/exercise.model');

const validExercise = {
  username: 'test_user',
  exerciseType: 'Yoga',
  duration: 30,
  date: new Date(),
};

test('accepts a custom activity type', async () => {
  const exercise = new Exercise(validExercise);

  await expect(exercise.validate()).resolves.toBeUndefined();
});

test('rejects custom activity types longer than 50 characters', async () => {
  const exercise = new Exercise({
    ...validExercise,
    exerciseType: 'a'.repeat(51),
  });

  await expect(exercise.validate()).rejects.toMatchObject({
    errors: { exerciseType: expect.anything() },
  });
});
