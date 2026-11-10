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