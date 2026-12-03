import {
  Alert,
  Box,
  Button,
  Paper,
  Typography,
} from '@mui/material';
import {
  DirectionsRun,
  DirectionsBike,
  FitnessCenter,
  MoreHoriz,
  Pool,
  AccessTime,
  LocalFireDepartment,
} from '@mui/icons-material';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { getActivityBreakdown, getRecentExercises, getWeeklyExercises } from '../api';
import SummaryCard from './SummaryCard';
import './Dashboard.css';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const activityBreakdownTypes = [
  { value: 'Gym', label: 'Strength', color: '#e9459b' },
  { value: 'Running', label: 'Running', color: '#4285f4' },
  { value: 'Cycling', label: 'Cycle', color: '#00a878' },
  { value: 'Swimming', label: 'Swimming', color: '#ff9800' },
];

const getActivityIcon = (exerciseType) => {
  const activities = {
    Gym: { Icon: FitnessCenter, color: '#e9459b' },
    Running: { Icon: DirectionsRun, color: '#4285f4' },
    Cycling: { Icon: DirectionsBike, color: '#00a878' },
    Swimming: { Icon: Pool, color: '#ff9800' },
  };
  return activities[exerciseType] || { Icon: MoreHoriz, color: '#757575' };
};

const formatActivityDate = (date) => {
  const parsedDate = new Date(date);
  return {
    weekday: new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(parsedDate),
    date: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(parsedDate),
  };
};

const getCurrentWeekRange = (date = new Date()) => {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - start.getDay());
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return { start, end };
};

const createWeeklySummary = (exercises, date = new Date()) => {
  const { start, end } = getCurrentWeekRange(date);
  const currentWeekExercises = exercises.filter(({ date: exerciseDate }) => {
    const parsedDate = new Date(exerciseDate);
    return parsedDate >= start && parsedDate < end;
  });
  const activeDays = new Set(
    currentWeekExercises.map(({ date: exerciseDate }) => new Date(exerciseDate).toDateString())
  );
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const streakEnd = activeDays.has(today.toDateString())
    ? today
    : new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  let dayStreak = 0;
  const streakDate = new Date(streakEnd);

  while (streakDate >= start && activeDays.has(streakDate.toDateString())) {
    dayStreak += 1;
    streakDate.setDate(streakDate.getDate() - 1);
  }

  return {
    workoutCount: currentWeekExercises.length,
    totalDuration: currentWeekExercises.reduce((total, { duration }) => total + duration, 0),
    dayStreak,
  };
};

const formatWeeklyDuration = (duration) => {
  if (duration < 60) {
    return `${duration} mins`;
  }

  const hours = Math.floor(duration / 60);
  const minutes = duration % 60;
  const formattedHours = `${hours} ${hours === 1 ? 'hour' : 'hours'}`;

  return minutes
    ? `${formattedHours} ${minutes} ${minutes === 1 ? 'min' : 'mins'}`
    : formattedHours;
};

const createBreakdown = (activities) => {
  const counts = new Map(activityBreakdownTypes.map(({ value }) => [value, 0]));
  let otherCount = 0;

  activities.forEach(({ _id, count }) => {
    if (counts.has(_id)) {
      counts.set(_id, count);
    } else {
      otherCount += count;
    }
  });

  if (otherCount > 0) {
    counts.set('Other', otherCount);
  }

  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  const types = [
    ...activityBreakdownTypes,
    ...(otherCount > 0 ? [{ value: 'Other', label: 'Other', color: '#757575' }] : []),
  ];
  let cumulativePercentage = 0;
  const segments = types.map((type) => {
    const count = counts.get(type.value) || 0;
    const percentage = total ? (count / total) * 100 : 0;
    const segment = {
      ...type,
      count,
      percentage: Math.round(percentage),
      start: cumulativePercentage,
      end: cumulativePercentage + percentage,
    };
    cumulativePercentage += percentage;
    return segment;
  });

  return {
    segments,
    gradient: total
      ? `conic-gradient(${segments.map(({ color, start, end }) => (
        `${color} ${start}% ${end}%`
      )).join(', ')})`
      : '#e8e8e8',
  };
};

const formatDuration = (totalMinutes) => {
  if (!totalMinutes || totalMinutes <= 0) return '0 mins';

  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  if (hours === 0) {
    return `${mins} mins`;
  }

  const hourLabel = hours === 1 ? 'hour' : 'hours';
  return `${hours} ${hourLabel} ${mins} mins`;
};

const Dashboard = ({ currentUser, children }) => {
  const [recentExercises, setRecentExercises] = useState([]);
  const [recentExercisesError, setRecentExercisesError] = useState('');
  const [isLoadingRecentExercises, setIsLoadingRecentExercises] = useState(false);
  const [activityBreakdown, setActivityBreakdown] = useState([]);
  const [activityBreakdownError, setActivityBreakdownError] = useState('');
  const [isLoadingActivityBreakdown, setIsLoadingActivityBreakdown] = useState(false);
  const [weeklyExercises, setWeeklyExercises] = useState([]);
  const [weeklySummaryError, setWeeklySummaryError] = useState('');
  const [isLoadingWeeklySummary, setIsLoadingWeeklySummary] = useState(false);
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date());
  const breakdown = createBreakdown(activityBreakdown);
  const weeklySummary = createWeeklySummary(weeklyExercises);

  useEffect(() => {
    if (children || !currentUser) return undefined;

    let isMounted = true;
    setRecentExercisesError('');
    setRecentExercises([]);
    setIsLoadingRecentExercises(true);
    setActivityBreakdownError('');
    setActivityBreakdown([]);
    setIsLoadingActivityBreakdown(true);
    setWeeklySummaryError('');
    setWeeklyExercises([]);
    setIsLoadingWeeklySummary(true);

    const loadRecentExercises = async () => {
      try {
        const response = await getRecentExercises(currentUser);
        if (isMounted) {
          const newestActivities = [...response.data]
            .sort((first, second) => new Date(second.date) - new Date(first.date))
            .slice(0, 3);
          setRecentExercises(newestActivities);
        }
      } catch (error) {
        console.error('Failed to load recent activities', error);
        if (isMounted) {
          setRecentExercisesError('Unable to load recent activities. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setIsLoadingRecentExercises(false);
        }
      }
    };

    const loadActivityBreakdown = async () => {
      try {
        const response = await getActivityBreakdown(currentUser);
        if (isMounted) {
          setActivityBreakdown(response.data);
        }
      } catch (error) {
        console.error('Failed to load activity breakdown', error);
        if (isMounted) {
          setActivityBreakdownError('Unable to load activity breakdown. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setIsLoadingActivityBreakdown(false);
        }
      }
    };

    const loadWeeklySummary = async () => {
      const { start, end } = getCurrentWeekRange();
      try {
        const response = await getWeeklyExercises(currentUser, start.toISOString(), end.toISOString());
        if (isMounted) {
          setWeeklyExercises(response.data);
        }
      } catch (error) {
        console.error('Failed to load this week’s activity summary', error);
        if (isMounted) {
          setWeeklySummaryError('Unable to load this week’s summary. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setIsLoadingWeeklySummary(false);
        }
      }
    };

    loadRecentExercises();
    loadActivityBreakdown();
    loadWeeklySummary();
    return () => {
      isMounted = false;
    };
  }, [children, currentUser]);

  return (
    <Box className="dashboard">
      <Box component="main" className="dashboard-main">
        <Box className="dashboard-content">
          {children || (
            <>
              <Box className="dashboard-welcome" sx={{ alignItems: 'stretch' }}>
                <Box>
                  <Typography
                    component="h1"
                    variant="h3"
                    fontWeight={600}
                    className="dashboard-heading"
                  >
                    Dashboard
                  </Typography>
                      <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        Here&apos;s your activity overview:
                      </Typography>
                  </Box>
                    <Box 
                      sx={{ 
                        flex: 1, 
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'center', 
                        alignItems: 'center', 
                        textAlign: 'center',
                        height: '100%'
                      }}
                      >
                      <Typography component="h1" variant="h3">
                        {getGreeting()}, {currentUser}
                      </Typography>
                  </Box>
                <Paper className="dashboard-date" elevation={0} sx={{alignSelf: 'flex-start'}}>
                  <Typography variant="caption" color="text.secondary">Today</Typography>
                  <Typography variant="body2" fontWeight={600}>{today}</Typography>
                </Paper>
              </Box>

              {/* Summary statistics */}
              <Box className="dashboard-summary-statistics">
                <SummaryCard
                  value={isLoadingWeeklySummary ? '...' : weeklySummaryError ? '—' : weeklySummary.workoutCount}
                  icon={<FitnessCenter aria-hidden="true" sx={{ fontSize: 32 }} />}
                  supportingText="Workouts this week"
                />
              </Box>

              <Box className="dashboard-summary-statistics">
                <SummaryCard
                  value={isLoadingWeeklySummary ? '...' : weeklySummaryError ? '—' : formatWeeklyDuration(weeklySummary.totalDuration)}
                  icon={<AccessTime aria-hidden="true" sx={{ fontSize: 32 }} />}
                  supportingText="Total exercise time this week"
                />
              </Box>

              <Box className="dashboard-summary-statistics">
                <SummaryCard
                  value={isLoadingWeeklySummary
                    ? '...'
                    : weeklySummaryError
                      ? '—'
                      : `${weeklySummary.dayStreak} ${weeklySummary.dayStreak === 1 ? 'day' : 'days'}`}
                  icon={<LocalFireDepartment aria-hidden="true" sx={{ fontSize: 32 }} />}
                  supportingText="Day Streak"
                />
              </Box>
              {weeklySummaryError && (
                <Alert severity="error" sx={{ gridColumn: '1 / -1', mt: 1 }}>
                  {weeklySummaryError}
                </Alert>
              )}
              
              {/* Dashboard overview grid */}
              <Box className="dashboard-overview-grid">
                {/* Recent activity section */}
                <Paper className="dashboard-recent-activity" elevation={0}>
                  <Box className="dashboard-recent-header">
                    <Typography component="h2" variant="h6" className="dashboard-recent-title">
                      Recent activity
                    </Typography>
                    <NavLink
                      to="/journal"
                      className="dashboard-view-journal-link"
                      aria-label="View journal"
                    >
                      View journal →
                    </NavLink>
                  </Box>
                  {recentExercisesError && (
                    <Alert severity="error" sx={{ mt: 2 }}>{recentExercisesError}</Alert>
                  )}
                  {!recentExercisesError && isLoadingRecentExercises && (
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                      Loading recent activities...
                    </Typography>
                  )}
                  {!recentExercisesError && !isLoadingRecentExercises && recentExercises.length === 0 && (
                    <Box className="dashboard-recent-empty">
                      <Typography color="text.secondary">
                        No activities yet. Log your first activity to see it here.
                      </Typography>
                      <Button component={NavLink} to="/logActivity" variant="contained" sx={{ mt: 2 }}>
                        Log an activity
                      </Button>
                    </Box>
                  )}
                  {!recentExercisesError && !isLoadingRecentExercises && recentExercises.length > 0 && (
                    <Box component="ul" className="dashboard-activity-list" aria-label="Recent activities">
                      {recentExercises.map((exercise) => {
                        const { weekday, date } = formatActivityDate(exercise.date);
                        const { Icon: ActivityIcon, color } = getActivityIcon(exercise.exerciseType);
                        const activityName = exercise.exerciseType === 'Gym'
                          ? 'Strength'
                          : exercise.exerciseType;
                        return (
                          <Box component="li" key={exercise._id} className="dashboard-activity-row">
                            <Box className="dashboard-activity-date">
                              <Typography variant="body2" fontWeight={600}>{weekday}</Typography>
                              <Typography variant="caption" color="text.secondary">{date}</Typography>
                            </Box>
                            <ActivityIcon
                              className="dashboard-activity-icon"
                              sx={{ color }}
                            />
                            <Box className="dashboard-activity-details">
                              <Typography variant="body2" fontWeight={600}>{activityName}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {exercise.description || '-'}
                              </Typography>
                            </Box>
                            <Typography className="dashboard-activity-duration" variant="body2" fontWeight={600}
                            sx={{ fontVariant: 'tabular-nums' }}>
                              {formatDuration(exercise.duration)}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Box>
                  )}
                </Paper>

                {/* Activity breakdown section */}
                <Paper className="dashboard-activity-breakdown" elevation={0}>
                  <Typography component="h2" variant="h6" className="dashboard-recent-title">
                    Activity breakdown
                  </Typography>
                  <Typography
                    component="p"
                    variant="body2"
                    color="text.secondary"
                  >
                    % of activity sessions by exercise type
                  </Typography>
                  {activityBreakdownError && (
                    <Alert severity="error" sx={{ mt: 2 }}>{activityBreakdownError}</Alert>
                  )}
                  {!activityBreakdownError && isLoadingActivityBreakdown && (
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                      Loading activity breakdown...
                    </Typography>
                  )}
                  {!activityBreakdownError && !isLoadingActivityBreakdown && (
                    <Box className="dashboard-breakdown-content">
                      <Box
                        className="dashboard-breakdown-chart"
                        role="img"
                        aria-label="Activity breakdown chart"
                        sx={{ background: breakdown.gradient }}
                      >
                        <Box className="dashboard-breakdown-chart-hole" />
                      </Box>
                      {/* Activity breakdown legend */}
                      <Box component="ul" className="dashboard-breakdown-legend">
                        {breakdown.segments.map((segment) => (
                          <Box
                            component="li"
                            key={segment.value}
                            className="dashboard-breakdown-legend-item"
                          >
                            <Box
                              className="dashboard-breakdown-legend-dot"
                              sx={{ backgroundColor: segment.color }}
                            />
                            <Typography variant="caption">{segment.label}</Typography>
                            <Typography variant="caption" fontWeight={600}>
                              {segment.percentage}%
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )}
                </Paper>
              </Box>
            </>
          )}
        </Box>
      </Box>
    </Box >
  );
};

export default Dashboard;
