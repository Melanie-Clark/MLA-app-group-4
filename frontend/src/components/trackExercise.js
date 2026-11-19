import { useState } from 'react';
import { trackExercise } from '../api';
import {
  Alert,
  Box,
  Button,
  Collapse,
  Grid,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import {
  CalendarToday,
  DirectionsRun,
  DirectionsBike,
  Pool,
  FitnessCenter,
  MoreHoriz,
} from '@mui/icons-material';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Dashboard from './dashboard';
import './trackExercise.css';

const activities = [
  { value: 'Gym', label: 'Strength', detail: 'Weightlifting', Icon: FitnessCenter, color: '#e9459b' },
  { value: 'Running', label: 'Running', detail: 'Outdoor', Icon: DirectionsRun, color: '#4285f4' },
  { value: 'Cycling', label: 'Cycling', detail: 'Road bike', Icon: DirectionsBike, color: '#00a878' },
  { value: 'Swimming', label: 'Swimming', detail: 'Laps', Icon: Pool, color: '#ff9800' },
  { value: 'Other', label: 'Other', detail: 'Custom', Icon: MoreHoriz, color: '#757575' },
];

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const MINUTES = Array.from({ length: 60 }, (_, minute) => minute);

const TrackExercise = ({ currentUser, onLogout }) => {
  const [state, setState] = useState({
    exerciseType: '',
    description: '',
    date: new Date(),
  });
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customActivityType, setCustomActivityType] = useState('');
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  const totalDuration = (hours * 60) + minutes;

  const clearFeedback = () => {
    setMessage('');
    setErrorMessage('');
  };

  const selectExerciseType = (type) => {
    setState((previousState) => ({ ...previousState, exerciseType: type }));
    if (type !== 'Other') {
      setCustomActivityType('');
    }
    clearFeedback();
  };

  const onSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    if (!state.exerciseType) {
      setErrorMessage('Please select an exercise type');
      setMessage('');
      return;
    }

    const exerciseType = state.exerciseType === 'Other'
      ? customActivityType.trim()
      : state.exerciseType;
    if (!exerciseType) {
      setErrorMessage('Please enter a custom activity type');
      setMessage('');
      return;
    }

    if (totalDuration <= 0) {
      setErrorMessage('Please enter a duration greater than zero');
      setMessage('');
      return;
    }

    clearFeedback();
    setIsSubmitting(true);

    const dataToSubmit = {
      username: currentUser,
      ...state,
      exerciseType,
      duration: totalDuration,
    };

    try {
      await trackExercise(dataToSubmit);
      setState({
        exerciseType: '',
        description: '',
        date: new Date(),
      });
      setHours(0);
      setMinutes(0);
      setCustomActivityType('');
      setMessage('Activity logged successfully! Well done!');
    } catch (error) {
      console.error('There was an error logging your activity!', error);
      setErrorMessage(
        error.response?.data?.message ||
        'Unable to save your activity. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const setDuration = (setter, value, max) => {
    const parsedValue = Number.parseInt(value, 10);
    setter(Number.isNaN(parsedValue) ? 0 : Math.min(Math.max(parsedValue, 0), max));
    clearFeedback();
  };

  return (
    <Dashboard currentUser={currentUser} onLogout={onLogout}>
      <Box className="track-exercise-page">
        <Box className="track-exercise-heading">
          <Typography component="h1" variant="h3" fontWeight={600}>
            Track Exercise
          </Typography>
          <Typography color="text.secondary">
            Log your daily activities and track your progress.
          </Typography>
        </Box>

        <Paper component="form" onSubmit={onSubmit} className="track-exercise-form" elevation={0}>
          <Typography component="h2" variant="h6" fontWeight={600} className="track-exercise-section-title">
            Select Activity
          </Typography>

          <Box className="track-exercise-activities" role="group" aria-label="Select activity">
            {activities.map(({ value, label, detail, Icon, color }) => {
              const isSelected = state.exerciseType === value;
              return (
                <Button
                  key={value}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${label} ${detail}`}
                  onClick={() => selectExerciseType(value)}
                  className={`track-exercise-activity${isSelected ? ' selected' : ''}`}
                  sx={{ '--activity-color': color }}
                >
                  <Icon className="track-exercise-activity-icon" />
                  <Typography component="span" fontWeight={600}>{label}</Typography>
                  <Typography component="span" variant="body2" color="text.secondary">
                    {detail}
                  </Typography>
                </Button>
              );
            })}
          </Box>

          <Collapse in={state.exerciseType === 'Other'} unmountOnExit>
            <TextField
              fullWidth
              label="Custom activity type"
              placeholder="e.g. Yoga"
              value={customActivityType}
              onChange={(event) => {
                setCustomActivityType(event.target.value);
                clearFeedback();
              }}
              slotProps={{ htmlInput: { maxLength: 50 } }}
              sx={{ mb: 2 }}
            />
          </Collapse>

          <Grid container spacing={2} className="track-exercise-fields">
            <Grid size={{ xs: 12, md: 6 }}>
              <DatePicker
                selected={state.date}
                onChange={(date) => {
                  setState((previousState) => ({ ...previousState, date }));
                  clearFeedback();
                }}
                dateFormat="EEE dd MMM yyyy"
                maxDate={new Date()}
                customInput={
                  <TextField
                    fullWidth
                    label="Date"
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <CalendarToday
                              className="track-exercise-date-icon"
                              fontSize="small"
                              aria-hidden="true"
                            />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                }
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Description"
                placeholder="e.g. Lower body session"
                value={state.description}
                onChange={(event) => {
                  setState((previousState) => ({
                    ...previousState,
                    description: event.target.value,
                  }));
                  clearFeedback();
                }}
                slotProps={{ htmlInput: { maxLength: 200 } }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Duration (hours)"
                select
                value={hours}
                onChange={(event) => setDuration(setHours, event.target.value, 23)}
                slotProps={{ select: { native: true } }}
              >
                {HOURS.map((hour) => (
                  <option key={hour} value={hour}>{hour}</option>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Duration (minutes)"
                select
                value={minutes}
                onChange={(event) => setDuration(setMinutes, event.target.value, 59)}
                slotProps={{ select: { native: true } }}
              >
                {MINUTES.map((minute) => (
                  <option key={minute} value={minute}>{minute}</option>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {message && <Alert severity="success" sx={{ mt: 2 }}>{message}</Alert>}
          {errorMessage && <Alert severity="error" sx={{ mt: 2 }}>{errorMessage}</Alert>}

          <Box className="track-exercise-actions">
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              className="track-exercise-save"
            >
              {isSubmitting ? 'Saving...' : 'Save Activity'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Dashboard>
  );
};

export default TrackExercise;
