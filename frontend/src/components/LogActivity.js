import { useState, useRef } from 'react';
import { logActivity } from '../api';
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
  IconButton,
} from '@mui/material';
import { CalendarToday } from '@mui/icons-material';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {
  ACTIVITY_TYPES,
  OTHER_ACTIVITY_TYPE,
  getActivityDetails,
  getActivityLabel,
} from '../shared/activities';
import './LogActivity.css';

const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const MAX_CUSTOM_ACTIVITY_TYPE_LENGTH = 50;
const MAX_DESCRIPTION_LENGTH = 200;
const activities = [...ACTIVITY_TYPES, OTHER_ACTIVITY_TYPE];
const HOURS = Array.from({ length: HOURS_PER_DAY }, (_, hour) => hour);
const MINUTES = Array.from({ length: MINUTES_PER_HOUR }, (_, minute) => minute);

const LogActivity = ({ currentUser }) => {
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

  const datePickerRef = useRef(null);
  const totalDuration = (hours * MINUTES_PER_HOUR) + minutes;

  const clearFeedback = () => {
    setMessage('');
    setErrorMessage('');
  };

  const selectExerciseType = (type) => {
    setState((previousState) => ({ ...previousState, exerciseType: type }));
    if (type !== OTHER_ACTIVITY_TYPE) {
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

    const exerciseType = state.exerciseType === OTHER_ACTIVITY_TYPE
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
      await logActivity(dataToSubmit);
      setState({
        exerciseType: '',
        description: '',
        date: new Date(),
      });
      setHours(0);
      setMinutes(0);
      setCustomActivityType('');
      setMessage(
        <>
          <strong>Activity saved successfully! Well done!</strong>
          <br />
          Your {exerciseType} workout has been added to your journal.
          <br />
        </>
      );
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
    <>
      <Box className="log-activity-page">
        <Box className="log-activity-heading">
          <Typography component="h1" variant="h3" fontWeight={600}>
            Log Activity
          </Typography>
          <Typography color="text.secondary">
            Log your daily activities and track your progress.
          </Typography>
        </Box>

        <Paper component="form" onSubmit={onSubmit} className="log-activity-form" elevation={0}>
          <Typography component="h2" variant="h6" fontWeight={600} className="log-activity-section-title">
            Select Activity
          </Typography>

          <Box className="log-activity-activities" role="group" aria-label="Select activity">
            {activities.map((activityType) => {
              const { Icon, color } = getActivityDetails(activityType);
              const label = getActivityLabel(activityType);
              const isSelected = state.exerciseType === activityType;
              return (
                <Button
                  key={activityType}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={label}
                  onClick={() => selectExerciseType(activityType)}
                  className={`log-activity${isSelected ? ' selected' : ''}`}
                  sx={{ '--activity-color': color }}
                >
                  <Icon className="log-activity-icon" />
                  <Typography component="span" fontWeight={600}>{label}</Typography>
                </Button>
              );
            })}
          </Box>

          <Collapse in={state.exerciseType === OTHER_ACTIVITY_TYPE} unmountOnExit>
            <TextField
              fullWidth
              label="Custom activity type"
              placeholder="e.g. Yoga"
              value={customActivityType}
              onChange={(event) => {
                setCustomActivityType(event.target.value);
                clearFeedback();
              }}
              slotProps={{ htmlInput: { maxLength: MAX_CUSTOM_ACTIVITY_TYPE_LENGTH } }}
              sx={{ mb: 2 }}
            />
          </Collapse>

          <Grid container spacing={2} className="log-activity-fields">
            <Grid size={{ xs: 12, md: 6 }}>
              <DatePicker
                selected={state.date}
                onChange={(date) => {
                  setState((previousState) => ({ ...previousState, date }));
                  clearFeedback();
                }}
                dateFormat="EEE dd MMM yyyy"
                maxDate={new Date()}
                onChangeRaw={(e) => e.preventDefault()} 
                customInput={
                  <TextField
                    fullWidth
                    label="Date"
                     sx={{
                      '& .MuiInputBase-input': {
                        cursor: 'pointer',
                        color: '#333',
                        caretColor: 'transparent',
                      },
                    }}
                    slotProps={{
                      input: {
                        readOnly: true,
                        tabIndex: -1,
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => datePickerRef.current?.setOpen(true)}
                              size="small"
                              sx={{
                                '&:hover': { backgroundColor: '#F8BBD0' },
                                '&:focus': { backgroundColor: '#F8BBD0' },
                              }}
                            >
                            <CalendarToday
                              className="log-activity-date-icon"
                              fontSize="small"
                              aria-hidden="true"
                            />
                            </IconButton>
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
                slotProps={{ htmlInput: { maxLength: MAX_DESCRIPTION_LENGTH } }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Duration (hours)"
                select
                value={hours}
                onChange={(event) => setDuration(setHours, event.target.value, HOURS_PER_DAY - 1)}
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
                onChange={(event) => setDuration(setMinutes, event.target.value, MINUTES_PER_HOUR - 1)}
                slotProps={{ select: { native: true } }}
              >
                {MINUTES.map((minute) => (
                  <option key={minute} value={minute}>{minute}</option>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {message && (
            <Alert severity="success" sx={{ mt: 2 }}>
              {message}
              <a href="/journal">View in journal</a>
            </Alert>
          )}

          {errorMessage && <Alert severity="error" sx={{ mt: 2 }}>{errorMessage}</Alert>}

          <Box className="log-activity-actions">
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              className="log-activity-save"
            >
              {isSubmitting ? 'Saving...' : 'Save Activity'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </>
  );
};

export default LogActivity;
