import { useState, useEffect } from 'react';
import moment from 'moment';
import { NavLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Typography,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  DirectionsRun,
  DirectionsBike,
  Pool,
  FitnessCenter,
  MoreHoriz,
  EditOutlined,
  MonitorHeart,
  VisibilityOutlined,
} from '@mui/icons-material';
import { getWeeklyExercises } from '../api';
import './Journal.css';

const activities = {
  Gym: {
    label: 'Strength',
    Icon: FitnessCenter,
    color: '#e9459b',
  },
  Running: {
    label: 'Running',
    Icon: DirectionsRun,
    color: '#4285f4',
  },
  Cycling: {
    label: 'Cycling',
    Icon: DirectionsBike,
    color: '#00a878',
  },
  Swimming: {
    label: 'Swimming',
    Icon: Pool,
    color: '#ff9800',
  },
};

const Journal = ({ currentUser }) => {
  const [startDate, setStartDate] = useState(
    moment().startOf('isoWeek').toDate()
  );
  const [exercises, setExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const endDate = moment(startDate).endOf('isoWeek').toDate();

  useEffect(() => {
    let isActive = true;

    const fetchExercises = async () => {
      setIsLoading(true);
      setErrorMessage('');
      setExercises([]);

      try {
        const weekStart = moment(startDate).startOf('isoWeek');
        const weekEnd = weekStart.clone().add(1, 'week');
        const response = await getWeeklyExercises(
          currentUser,
          weekStart.toISOString(),
          weekEnd.toISOString()
        );

        if (!isActive) return;

        if (Array.isArray(response.data)) {
          setExercises(response.data);
        } else {
          setErrorMessage('Unable to load journal entries.');
        }
      } catch (error) {
        if (isActive) {
          console.error('Failed to fetch exercises', error);
          setErrorMessage('Unable to load your exercises. Please try again.');
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    if (currentUser) {
      fetchExercises();
    } else {
      setIsLoading(false);
      setErrorMessage('Please log in to view your journal.');
    }

    return () => {
      isActive = false;
    };
  }, [currentUser, startDate]);

  const changeWeek = (direction) => {
    setStartDate((previousDate) =>
      moment(previousDate)
        .add(direction, 'weeks')
        .startOf('isoWeek')
        .toDate()
    );
  };

  const formatDateRange = () => {
    const start = moment(startDate);
    const end = moment(endDate);

    if (start.isSame(end, 'month')) {
      return `${start.format('D')} – ${end.format('D MMM YYYY')}`;
    }

    return `${start.format('D MMM')} – ${end.format('D MMM YYYY')}`;
  };

  const sortedExercises = [...exercises].sort((a, b) =>
    moment(a.date).valueOf() - moment(b.date).valueOf()
  );

  return (
    <Box className="journal-page">
      <Box className="journal-heading">
        <Typography component="h1" variant="h3" fontWeight={600}>
          Weekly exercise journal
        </Typography>
        <Typography color="text.secondary">
          View, edit or delete your workouts.
        </Typography>
      </Box>

      <Box className="journal-navigation">
        <Button
          variant="contained"
          startIcon={<ChevronLeft />}
          onClick={() => changeWeek(-1)}
        >
          Previous
        </Button>

        <Typography
          className="journal-date-range"
          fontWeight={600}
        >
          {formatDateRange()}
        </Typography>

        <Button
          variant="contained"
          endIcon={<ChevronRight />}
          onClick={() => changeWeek(1)}
        >
          Next
        </Button>
      </Box>

      {isLoading ? (
        <Box className="journal-feedback">
          <CircularProgress />
          <Typography>Loading your workouts...</Typography>
        </Box>
      ) : errorMessage ? (
        <Alert severity="error">{errorMessage}</Alert>
      ) : sortedExercises.length === 0 ? (
        <Paper className="journal-empty-state" elevation={0}>
          <Box className="journal-empty-icon">
            <MonitorHeart aria-hidden="true" />
          </Box>
          <Typography component="h2" variant="h5" fontWeight={600}>
            No workouts recorded this week
          </Typography>
          <Typography color="text.secondary">
            Log your first workout to start tracking your progress.
          </Typography>
          <Button
            component={NavLink}
            to="/logActivity"
            variant="contained"
            className="journal-track-activity"
          >
            Track an activity
          </Button>
        </Paper>
      ) : (
        <Box className="journal-exercise-list">
          {sortedExercises.map((exercise, index) => {
            const activity =
              activities[exercise.exerciseType] || {
                label: exercise.exerciseType || 'Other',
                Icon: MoreHoriz,
                color: '#757575',
              };

            const { label, Icon, color } = activity;

            return (
              <Paper
                key={exercise._id || exercise.id || index}
                className="journal-exercise-card"
                elevation={0}
              >
                <Box className="journal-exercise-date">
                  <Typography fontWeight={600} variant="body2">
                    {exercise.date
                      ? moment(exercise.date).format('ddd')
                      : '—'}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {exercise.date
                      ? moment(exercise.date).format('D MMM')
                      : 'No date'}
                  </Typography>
                </Box>

                <Box
                  className="journal-exercise-icon"
                  sx={{ color }}
                >
                  <Icon />
                </Box>

                <Box className="journal-exercise-details">
                  <Typography fontWeight={600} variant="body2">
                    {label}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {exercise.description || 'No description'}
                  </Typography>
                </Box>

                <Typography
                  className="journal-exercise-duration"
                  fontWeight={600}
                  variant="body2"
                >
                  {exercise.totalDuration ?? exercise.duration ?? 0} mins
                </Typography>

                <Box className="journal-exercise-actions">
                  <IconButton
                    aria-label={`Edit ${label}`}
                    disabled
                    title="Edit functionality coming soon"
                  >
                    <EditOutlined fontSize="small" />
                  </IconButton>

                  <IconButton
                    aria-label={`View ${label}`}
                    disabled
                    title="View functionality coming soon"
                  >
                    <VisibilityOutlined fontSize="small" />
                  </IconButton>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default Journal;