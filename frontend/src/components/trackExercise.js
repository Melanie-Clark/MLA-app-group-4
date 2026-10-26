import { useState, forwardRef } from 'react';
import { Button, Form } from 'react-bootstrap';
import { trackExercise } from '../api';
import 'bootstrap/dist/css/bootstrap.min.css';
import IconButton from '@material-ui/core/IconButton';
import DirectionsRunIcon from '@material-ui/icons/DirectionsRun';
import BikeIcon from '@material-ui/icons/DirectionsBike';
import PoolIcon from '@material-ui/icons/Pool';
import FitnessCenterIcon from '@material-ui/icons/FitnessCenter';
import OtherIcon from '@material-ui/icons/HelpOutline';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import CalendarTodayTwoToneIcon from '@material-ui/icons/CalendarTodayTwoTone';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

// Prevent manual input from introducing invalid dates
const DatePickerReadOnlyInput = forwardRef((props, ref) => (
  <Form.Control
    ref={ref}
    {...props}
    style={{
      width: "130px",
      paddingLeft: "10px"
    }}
    readOnly />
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

  // Clear any existing error message and update the selected exercise type
  const selectExerciseType = (type) => {
    setState({ ...state, exerciseType: type });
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
      setTimeout(() => setMessage(''), 2000);

    } catch (error) {
      console.error('There was an error logging your activity!', error);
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
      <Form onSubmit={onSubmit} style={{ maxWidth: '400px', margin: 'auto' }}>

        <Form.Group controlId="formDate" className="form-margin">
          <Form.Label>Date:</Form.Label>
          <DatePicker
            selected={state.date}
            onChange={(date) => setState({ ...state, date })}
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
              />}
            toggleCalendarOnIconClick
          />
        </Form.Group>

        <div style={{ marginBottom: '20px' }}>
          <IconButton color={state.exerciseType === 'Running' ? "primary" : "default"} onClick={() => selectExerciseType('Running')}>
            <DirectionsRunIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Cycling' ? "primary" : "default"} onClick={() => selectExerciseType('Cycling')}>
            <BikeIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Swimming' ? "primary" : "default"} onClick={() => selectExerciseType('Swimming')}>
            <PoolIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Gym' ? "primary" : "default"} onClick={() => selectExerciseType('Gym')}>
            <FitnessCenterIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Other' ? "primary" : "default"} onClick={() => selectExerciseType('Other')}>
            <OtherIcon fontSize="large" />
          </IconButton>
        </div>

        <Form.Group controlId="description" style={{ marginBottom: '20px' }}>
          <Form.Label>Description:</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            maxLength={200}
            value={state.description}
            onChange={(e) => setState({ ...state, description: e.target.value })}
          />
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
                color: state.description.length >= 200 ? 'red' : 'gray', marginLeft: 'auto',
              }}
            >
              {state.description.length}/200 characters
            </span>
          </div>
        </Form.Group>

        {/* Duration group */}
        <div className="duration-section"
          style={{
            marginBottom: '40px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            padding: '15px',
          }}
        >
          <Form.Label>
            Duration:<span style={{ color: 'red' }}>*</span>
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
              onChange={(value) => { setHours(value); setErrorMessage(''); }}
            />

            <DurationSelect
              id="minutes"
              label="Minutes"
              value={minutes}
              options={MINUTES}
              onChange={(value) => { setMinutes(value); setErrorMessage(''); }}
            />
          </div>
        </div>

        <Button variant="success" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save activity'}
        </Button>
      </Form>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
    </div>
  );
};

export default TrackExercise;
