
import { useState, forwardRef } from 'react';
import { Form } from 'react-bootstrap';
import { trackExercise } from '../api';
import 'bootstrap/dist/css/bootstrap.min.css';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import BikeIcon from '@mui/icons-material/DirectionsBike';
import PoolIcon from '@mui/icons-material/Pool';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import OtherIcon from '@mui/icons-material/HelpOutlined';
import CalendarTodayTwoToneIcon from '@mui/icons-material/CalendarTodayTwoTone';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

// Prevent manual input from introducing invalid dates
const DatePickerReadOnlyInput = forwardRef((props, ref) => (
  <Form.Control
    ref={ref}
    {...props}
    style={{
      width: '130px',
      paddingLeft: '10px',
    }}
    readOnly
  />
));

const DurationSelect = ({ id, label, value, options, onChange }) => (
  <Form.Group controlId={id}>
    <Form.Label>{label}:</Form.Label>
    <Form.Select
      value={value}
      style={{ width: '100px' }}
      onChange={(e) => onChange(Number(e.target.value))}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </Form.Select>
  </Form.Group>
);

const TrackExercise = ({ currentUser }) => {
  const [state, setState] = useState({
    exerciseType: '',
    description: '',
    date: new Date(),
  });

  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  // Calculate total duration in minutes
  const totalDuration = (hours * 60) + minutes;

  // Clear existing message and update the selected exercise type
  const selectExerciseType = (type) => {
    setState({ ...state, exerciseType: type });
    setMessage('');
    setErrorMessage('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (isSubmitting) return;

    // Validate required fields before submitting
    if (!state.exerciseType) {
      setErrorMessage('Please select an exercise type');
      setMessage('');
      return;
    }

    if (totalDuration <= 0) {
      setErrorMessage('Please enter a duration greater than zero');
      setMessage('');
      return;
    }

    setErrorMessage('');
    setMessage('');
    setIsSubmitting(true);

    const dataToSubmit = {
      username: currentUser,
      ...state,
      duration: totalDuration,
    };

    try {
      const response = await trackExercise(dataToSubmit);
      console.log(response.data);

      setState({
        exerciseType: '',
        description: '',
        date: new Date(),
      });
      setHours(0);
      setMinutes(0);

      setMessage('Activity logged successfully! Well done!');

    } catch (error) {
      console.error(
        'There was an error logging your activity!',
        error
      );
      setErrorMessage(
        error.response?.data?.message ||
        'Unable to save your activity. Please try again.'
      );
    } finally {
      // Reset submit button state
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h3>Track exercise</h3>

      <Form
        onSubmit={onSubmit}
        style={{ maxWidth: '400px', margin: 'auto' }}
      >
        <Form.Group
          controlId="formDate"
          className="form-margin"
        >
          <Form.Label>Date:</Form.Label>

          <DatePicker
            selected={state.date}
            onChange={(date) =>
              setState({ ...state, date })
            }
            dateFormat="dd/MM/yyyy"
            maxDate={new Date()}
            customInput={<DatePickerReadOnlyInput />}
            showIcon
            icon={
              <CalendarTodayTwoToneIcon
                style={{
                  position: 'absolute',
                  right: '0',
                }}
              />
            }
            toggleCalendarOnIconClick
          />
        </Form.Group>

        {/* Exercise type selection */}
        <div style={{ marginBottom: '20px' }}>
          <IconButton
            aria-label="Running"
            color={
              state.exerciseType === 'Running'
                ? 'primary'
                : 'default'
            }
            onClick={() => selectExerciseType('Running')}
          >
            <DirectionsRunIcon fontSize="large" />
          </IconButton>

          <IconButton
            aria-label="Cycling"
            color={
              state.exerciseType === 'Cycling'
                ? 'primary'
                : 'default'
            }
            onClick={() => selectExerciseType('Cycling')}
          >
            <BikeIcon fontSize="large" />
          </IconButton>

          <IconButton
            aria-label="Swimming"
            color={
              state.exerciseType === 'Swimming'
                ? 'primary'
                : 'default'
            }
            onClick={() => selectExerciseType('Swimming')}
          >
            <PoolIcon fontSize="large" />
          </IconButton>

          <IconButton
            aria-label="Gym"
            color={
              state.exerciseType === 'Gym'
                ? 'primary'
                : 'default'
            }
            onClick={() => selectExerciseType('Gym')}
          >
            <FitnessCenterIcon fontSize="large" />
          </IconButton>

          <IconButton
            aria-label="Other"
            color={
              state.exerciseType === 'Other'
                ? 'primary'
                : 'default'
            }
            onClick={() => selectExerciseType('Other')}
          >
            <OtherIcon fontSize="large" />
          </IconButton>
        </div>

        {/* Description - MUI TextField */}
        <Form.Group
          controlId="description"
          style={{ marginBottom: '20px' }}
        >
          <Form.Label>Description:</Form.Label>

          <TextField
            id="description-input"
            multiline
            rows={3}
            fullWidth
            placeholder="Enter your activity description"
            value={state.description}
            onChange={(e) =>{
              setState({
                ...state,
                description: e.target.value,
              });
              setErrorMessage('');
              setMessage('');
            }}
            slotProps={{
              htmlInput: {
                maxLength: 200,
                'aria-label': 'Description',
              },
            }}
          />

          {/* Character counter */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '5px',
              fontSize: '0.875rem',
            }}
          >
            {state.description.length >= 200 && (
              <span style={{ color: 'red' }}>
                Character limit reached!
              </span>
            )}

            <span
              style={{
                color:
                  state.description.length >= 200
                    ? 'red'
                    : 'gray',
                marginLeft: 'auto',
              }}
            >
              {state.description.length}/200 characters
            </span>
          </div>
        </Form.Group>

        {/* Duration group */}
        <div
          className="duration-section"
          style={{
            marginBottom: '40px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            padding: '15px',
          }}
        >
          <Form.Label>
            Duration:
            <span style={{ color: 'red' }}>*</span>
          </Form.Label>

          <div
            style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center',
            }}
          >
            <DurationSelect
              id="hours"
              label="Hours"
              value={hours}
              options={HOURS}
              onChange={(value) => {
                setHours(value);
                setErrorMessage('');
                setMessage('');
              }}
            />

            <DurationSelect
              id="minutes"
              label="Minutes"
              value={minutes}
              options={MINUTES}
              onChange={(value) => {
                setMinutes(value);
                setErrorMessage('');
                setMessage('');
              }}
            />
          </div>
        </div>

        {/* Save activity - MUI Button */}
        <Button
          variant="contained"
          color="primary"
          type="submit"
          disabled={isSubmitting}
          fullWidth
        >
          {isSubmitting ? 'Saving...' : 'Save activity'}
        </Button>
      </Form>

      {/* Success and error messages */}
      {message && (
        <p style={{ color: 'green' }}>
          {message}
        </p>
      )}

      {errorMessage && (
        <p style={{ color: 'red' }}>
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default TrackExercise;
