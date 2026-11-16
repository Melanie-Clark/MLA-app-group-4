const mongoose = require('mongoose');
const { Schema } = mongoose;

// Validation constants
const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 30;
const DESCRIPTION_MAX_LENGTH = 200;

const exerciseSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required.'],
      minlength: [USERNAME_MIN_LENGTH, 'Username should be at least ${USERNAME_MIN_LENGTH} characters long.'],
      maxlength: [USERNAME_MAX_LENGTH, 'Username should not exceed ${USERNAME_MAX_LENGTH} characters.'],
      trim: true
    },
    exerciseType: {
      type: String,
      required: [true, 'Exercise type is required.'],
      enum: {
        values: ['Running', 'Cycling', 'Swimming', 'Gym', 'Other'],
        message: '{VALUE} is not a valid exercise type.',
      },
    },
    description: {
      type: String,
      required: false,
      trim: true,
      maxlength: [DESCRIPTION_MAX_LENGTH, 'Description should not exceed ${DESCRIPTION_MAX_LENGTH} characters.'],
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required.'],
      validate: {
        validator: Number.isInteger,
        message: 'Duration should be an integer.'
      },
      min: [1, 'Duration should be 1 minute or more.'],
      max: [1439, 'Duration cannot exceed 23 hours 59 minutes.']
    },
    date: {
      type: Date,
      required: [true, 'Date is required.'],
      validate: {
        validator: (value) => value <= new Date(),
        message: 'Date cannot be in the future.'
      }
    },
  },
  { timestamps: true }
);

const Exercise = mongoose.model('Exercise', exerciseSchema);

module.exports = Exercise;
