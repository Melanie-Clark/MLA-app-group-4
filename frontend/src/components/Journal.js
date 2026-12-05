import { useState, useEffect } from 'react';
import moment from 'moment';
import { NavLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  MonitorHeart,
} from '@mui/icons-material';
import { getRecentExercises, getWeeklyExercises } from '../api';
import { getActivityDetails, getActivityLabel } from '../shared/activities';
import { MISSING_DESCRIPTION } from '../shared/constants';
import formatDuration from '../shared/formatDuration';
import { getIsoWeekRange } from '../shared/isoWeek';
import './Journal.css';

const Journal = ({ currentUser }) => {
  const [startDate, setStartDate] = useState(() => getIsoWeekRange().start);
  const [exercises, setExercises] = useState([]);
  const [hasRecordedActivities, setHasRecordedActivities] = useState(false);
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
        const { start: weekStart, endExclusive: weekEnd } = getIsoWeekRange(startDate);
        const [weeklyResponse, recentResponse] = await Promise.all([
          getWeeklyExercises(currentUser, weekStart.toISOString(), weekEnd.toISOString()),
          getRecentExercises(currentUser),
        ]);

        if (!isActive) return;

        if (Array.isArray(weeklyResponse.data) && Array.isArray(recentResponse.data)) {
          setExercises(weeklyResponse.data);
          setHasRecordedActivities(recentResponse.data.length > 0);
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
      getIsoWeekRange(
        moment(previousDate).add(direction, 'weeks').toDate()
      ).start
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
    moment(b.date).valueOf() - moment(a.date).valueOf()
  );
  const selectedWeekStart = moment(startDate);
  const currentWeekStart = moment().startOf('isoWeek');
  const isCurrentWeek = selectedWeekStart.isSame(currentWeekStart, 'day');
  const emptyStateTitle = !hasRecordedActivities
    ? 'Your fitness journey starts here!'
    : 'Ready to get moving?';
  const emptyStateMessage = !hasRecordedActivities
    ? 'Log your first workout to track your progress'
    : 'Your next workout starts whenever you are.';

  return (
    <Box className="journal-page">
      <Box className="journal-heading">
        <Typography component="h1" variant="h3" fontWeight={600}>
          Weekly Exercise Journal
        </Typography>
        <Typography color="text.secondary">
          View your workouts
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
          disabled={isCurrentWeek}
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
            {emptyStateTitle}
          </Typography>
          <Typography color="text.secondary">
            {emptyStateMessage}
          </Typography>
          <Button
            component={NavLink}
            to="/logActivity"
            variant="contained"
            className="journal-track-activity"
          >
            Log an activity
          </Button>
        </Paper>
      ) : (
        <Box className="journal-exercise-list">
          {sortedExercises.map((exercise, index) => {
            const { Icon, color } = getActivityDetails(exercise.exerciseType);
            const label = getActivityLabel(exercise.exerciseType);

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
                    {exercise.description || MISSING_DESCRIPTION}
                  </Typography>
                </Box>

                <Typography
                  className="journal-exercise-duration"
                  fontWeight={600}
                  variant="body2"
                >
                  {formatDuration(exercise.totalDuration ?? exercise.duration ?? 0)}
                </Typography>

              </Paper>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default Journal;