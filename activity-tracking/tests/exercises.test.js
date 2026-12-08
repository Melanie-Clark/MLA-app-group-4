const request = require('supertest');
const express = require('express');
const router = require('../routes/exercises'); // Adjust relative path based on location
const Exercise = require('../models/exercise.model');

// Set up a mini Express app for testing
const app = express();
app.use(express.json());
app.use('/exercises', router);

// Mock the Mongoose model
jest.mock('../models/exercise.model');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /exercises', () => {
  test('should return a list of exercises', async () => {
    // Mock the database response
    Exercise.find.mockResolvedValue([
      { username: 'test_user', exerciseType: 'Running', duration: 20 }
    ]);

    const response = await request(app).get('/exercises');

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(1);
    expect(response.body[0].username).toBe('test_user');
  });

  test("returns only the requested user's three most recent exercises", async () => {
    const newestExercises = [
      { username: 'Ada', exerciseType: 'Yoga' },
      { username: 'Ada', exerciseType: 'Running' },
      { username: 'Ada', exerciseType: 'Cycling' },
    ];
    const limit = jest.fn().mockResolvedValue(newestExercises);
    const sort = jest.fn().mockReturnValue({ limit });
    Exercise.find.mockReturnValue({ sort });

    const response = await request(app).get('/exercises?username=Ada');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(3);
    expect(Exercise.find).toHaveBeenCalledWith({ username: 'Ada' });
    expect(sort).toHaveBeenCalledWith({ date: -1, createdAt: -1 });
    expect(limit).toHaveBeenCalledWith(3);
  });

  test('returns only the requested user’s exercises within the supplied week', async () => {
    const start = '2026-11-29T00:00:00.000Z';
    const end = '2026-12-06T00:00:00.000Z';
    const exercises = [
      {
        _id: 'activity-1',
        date: new Date('2026-12-02T12:00:00.000Z'),
        duration: 45,
        exerciseType: 'Gym',
        description: 'Lower body session',
      },
    ];
    Exercise.find.mockResolvedValue(exercises);

    const response = await request(app)
      .get(`/exercises/weekly?username=Ada&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{
      _id: 'activity-1',
      date: '2026-12-02T12:00:00.000Z',
      duration: 45,
      exerciseType: 'Gym',
      description: 'Lower body session',
    }]);
    expect(Exercise.find).toHaveBeenCalledWith({
      username: 'Ada',
      date: { $gte: new Date(start), $lt: new Date(end) },
    });
  });

  test('requires a valid user and date range for weekly exercises', async () => {
    const response = await request(app).get('/exercises/weekly?username=Ada&start=nope&end=also-nope');

    expect(response.status).toBe(400);
    expect(Exercise.find).not.toHaveBeenCalled();
  });

  test('returns activity type counts and durations for the requested user', async () => {
    const breakdown = [
      { _id: 'Gym', count: 2, duration: 90 },
      { _id: 'Yoga', count: 1, duration: 30 },
    ];
    Exercise.aggregate.mockResolvedValue(breakdown);

    const response = await request(app).get('/exercises/breakdown?username=Ada');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(breakdown);
    expect(Exercise.aggregate).toHaveBeenCalledWith([
      { $match: { username: 'Ada' } },
      {
        $group: {
          _id: '$exerciseType',
          count: { $sum: 1 },
          duration: { $sum: '$duration' },
        },
      },
    ]);
  });

  test('requires a username for activity breakdown', async () => {
    const response = await request(app).get('/exercises/breakdown');

    expect(response.status).toBe(400);
    expect(Exercise.aggregate).not.toHaveBeenCalled();
  });

  // Test POST: Add a new exercise
  //   test('POST /exercises/add should create a new exercise', async () => {
  //     const newExerciseData = {
  //       username: 'jane_doe',
  //       exerciseType: 'Cycling',
  //       description: 'Evening ride',
  //       duration: '45',
  //       date: '2026-06-01'
  //     };

  //     // Mock the .save() method on the Mongoose model instance
  //     Exercise.prototype.save = jest.fn().mockResolvedValue(true);

  //     const response = await request(app)
  //       .post('/exercises/add')
  //       .send(newExerciseData);

  //     expect(response.status).toBe(200);
  //     expect(response.body).toEqual({ message: 'Exercise added!' });
  //   });

});