import {
  Alert,
  Box,
  Button,
  Paper,
  Typography,
  Tooltip,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
} from '@mui/material';
import {
  FitnessCenter,
  AccessTime,
  LocalFireDepartment,
} from '@mui/icons-material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { getActivityBreakdown, getRecentExercises, getWeeklyExercises } from '../api';
import {
  ACTIVITY_ICONS,
  getActivityDetails,
  getActivityLabel,
} from '../shared/activities';
import { MISSING_DESCRIPTION } from '../shared/constants';
import formatDuration from '../shared/formatDuration';
import { getIsoWeekRange } from '../shared/isoWeek';
import SummaryCard from './SummaryCard';
import './Dashboard.css';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const activityBreakdownTypes = Object.entries(ACTIVITY_ICONS).map(
  ([value, { color }]) => ({ value, label: getActivityLabel(value), color })
);

const summaryCardIconFontSize = 32;

const formatActivityDate = (date) => {
  const parsedDate = new Date(date);
  return {
    weekday: new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(parsedDate),
    date: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(parsedDate),
  };
};

const createWeeklySummary = (exercises, date = new Date()) => {
  const { start, endExclusive } = getIsoWeekRange(date);
  const currentWeekExercises = exercises.filter(({ date: exerciseDate }) => {
    const parsedDate = new Date(exerciseDate);
    return parsedDate >= start && parsedDate < endExclusive;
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

const getDoughnutTotalFontSize = (value) => {
  // Adjusts the total font size to fit inside the doughnut chart
  const characterCount = String(value).length;

  if (characterCount >= 11) return '0.75rem';
  if (characterCount >= 9) return '0.875rem';
  if (characterCount >= 7) return '1.25rem';
  return undefined;
};

const createBreakdown = (activities, chartView) => {
  const counts = new Map(activityBreakdownTypes.map(({ value }) => [value, 0]));
  const durations = new Map(activityBreakdownTypes.map(({ value }) => [value, 0]));
  let otherCount = 0;
  let otherDuration = 0;

  activities.forEach(({ _id, count, duration }) => {
    if (counts.has(_id)) {
      counts.set(_id, count);
      durations.set(_id, (durations.get(_id) || 0) + (duration || 0));
    } else {
      otherCount += count;
      otherDuration += duration;
    }
  });

  if (otherCount > 0) {
    counts.set('Other', otherCount);
    durations.set('Other', otherDuration);
  }

  const totalSessions = [...counts.values()].reduce((sum, count) => sum + count, 0);
  const totalDuration = [...durations.values()].reduce((sum, duration) => sum + duration, 0);
  const total = chartView === 'time' ? totalDuration : totalSessions;
  const types = [
    ...activityBreakdownTypes,
    ...(otherCount > 0
      ? [{ value: 'Other', label: 'Other', color: getActivityDetails('Other').color }]
      : []),
  ];
  let cumulativePercentage = 0;
  const segments = types.map((type) => {
    const count = counts.get(type.value) || 0;
    const duration = durations.get(type.value) || 0;
    const value = chartView === 'time' ? duration : count;
    const percentage = total ? (value / total) * 100 : 0;
    const segment = {
      ...type,
      total: count,
      duration: duration,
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
  const [chartView, setChartView] = useState('sessions');
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date());
  const breakdown = createBreakdown(activityBreakdown, chartView);
  const weeklySummary = createWeeklySummary(weeklyExercises);
  const breakdownTimeTotal = formatWeeklyDuration(
    breakdown.segments.reduce((total, segment) => total + (segment.duration || 0), 0)
  )
    .replace(' hours ', 'h ')
    .replace(' hour ', 'h ')
    .replace(' mins', 'm');
  const breakdownTotalFontSize = chartView === 'time'
    ? getDoughnutTotalFontSize(breakdownTimeTotal)
    : undefined;
  const maxBreakdownHourDigits = Math.max(
    1,
    ...breakdown.segments.map(({ duration }) => (
      String(Math.floor((duration || 0) / 60)).length
    ))
  );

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
      const { start, endExclusive } = getIsoWeekRange();
      try {
        const response = await getWeeklyExercises(
          currentUser,
          start.toISOString(),
          endExclusive.toISOString()
        );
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
              <Box className="dashboard-welcome">
                <Box className="dashboard-title">
                  <Typography
                    component="h1"
                    variant="h3"
                    fontWeight={600}
                    className="dashboard-heading"
                  >
                    Dashboard
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    Activity overview  
                  </Typography>
                </Box>
                <Typography
                  component="h2"
                  variant="h3"
                  fontWeight={600}
                  className="dashboard-heading dashboard-greeting"
                >
                  {getGreeting()}, {currentUser}
                </Typography>
                <Paper className="dashboard-date" elevation={0} sx={{ alignSelf: 'flex-start' }}>
                  <Typography variant="caption" color="text.secondary">Today</Typography>
                  <Typography variant="body2" fontWeight={600}>{today}</Typography>
                </Paper>
              </Box>

              {/* Summary statistics */}
              <Box className="dashboard-summary-grid">
                <Box className="dashboard-summary-statistics dashboard-workouts-summary">
                  <SummaryCard
                    value={isLoadingWeeklySummary ? '...' : weeklySummaryError ? '—' : weeklySummary.workoutCount}
                    icon={<FitnessCenter aria-hidden="true" sx={{ fontSize: summaryCardIconFontSize }} />}
                    supportingText="Workouts this week"
                    supportingTextAction={
                      <Tooltip
                        title="Workouts this week (Monday - Sunday)"
                        arrow
                        placement="top"
                      >
                        <IconButton aria-label="Weekly workout information"
                          sx={{
                            p: 0,
                            top: '-3px',
                          }}>
                          <InfoOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    }
                  />
                </Box>

                <Box className="dashboard-summary-statistics dashboard-duration-summary">
                  <SummaryCard
                    value={
                      isLoadingWeeklySummary
                        ? '...'
                        : weeklySummaryError
                          ? '—'
                          : formatWeeklyDuration(weeklySummary.totalDuration)
                    }
                    icon={<AccessTime aria-hidden="true" sx={{ fontSize: summaryCardIconFontSize }} />}
                    supportingText="Total exercise time this week"
                    supportingTextAction={
                      <Tooltip
                        title="Total exercise time this week (Monday - Sunday)"
                        arrow
                        placement="top"
                      >
                        <IconButton aria-label="Weekly exercise time information"
                          sx={{
                            p: 0,
                            top: '-3px',
                          }}>
                          <InfoOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    }
                  />
                </Box>

                <Box className="dashboard-summary-statistics dashboard-streak-summary">
                  <SummaryCard
                    value={isLoadingWeeklySummary
                      ? '...'
                      : weeklySummaryError
                        ? '—'
                        : `${weeklySummary.dayStreak} ${weeklySummary.dayStreak === 1 ? 'day' : 'days'}`}
                    icon={<LocalFireDepartment aria-hidden="true" sx={{ fontSize: summaryCardIconFontSize }} />}
                    supportingText="Day streak this week"
                    supportingTextAction={
                      <Tooltip
                        title="Consecutive days of activity this week (Monday - Sunday)"
                        arrow
                        placement="top"
                      >
                        <IconButton aria-label="Day streak information"
                          sx={{
                            p: 0,
                            top: '-3px',
                          }}>
                          <InfoOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    }
                  />
                </Box>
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
                    <Box className="dashboard-recent-title-group">
                      <Typography component="h2" variant="h6" className="dashboard-recent-title">
                        Recent activity
                      </Typography>
                      <Tooltip
                        title="Last 3 activities"
                        arrow
                        placement="top"
                      >
                        <IconButton
                          aria-label="Recent activity information"
                          className="dashboard-recent-info-button"
                        >
                          <InfoOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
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
                      <Box className="dashboard-recent-empty-icon">
                        <FitnessCenter aria-hidden="true" />
                      </Box>
                      <Box className="dashboard-recent-empty-copy">
                        <Typography
                          component="h3"
                          variant="subtitle2"
                          className="dashboard-recent-empty-title"
                        >
                          Your fitness journey starts here!
                        </Typography>
                        <Typography color="text.secondary" variant="caption">
                          Log your first workout to track your progress.
                        </Typography>
                      </Box>
                      <Button
                        component={NavLink}
                        to="/logActivity"
                        variant="contained"
                        className="dashboard-first-workout-button"
                      >
                        Log your first workout
                      </Button>
                    </Box>
                  )}
                  {!recentExercisesError && !isLoadingRecentExercises && recentExercises.length > 0 && (
                    <Box component="ul" className="dashboard-activity-list" aria-label="Recent activities">
                      {recentExercises.map((exercise) => {
                        const { weekday, date } = formatActivityDate(exercise.date);
                        const { Icon: ActivityIcon, color } = getActivityDetails(exercise.exerciseType);
                        const activityName = getActivityLabel(exercise.exerciseType);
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
                                {exercise.description || MISSING_DESCRIPTION}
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

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography component="h2" variant="h6" className="dashboard-recent-title">
                          Activities recorded by type
                        </Typography>
                        <Tooltip
                          title="All activities to date"
                          arrow
                          placement="top"
                        >
                          <IconButton
                            aria-label="Activity breakdown information"
                            sx={{
                              p: 0,
                              ml: -0.5,
                              position: 'relative',
                              top: '-3px',
                            }}
                          >
                            <InfoOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>

                      <Typography component="p" variant="body2" color="text.secondary">
                        {chartView === 'sessions' ? 'Activity sessions by type' : 'Activity time by type'}
                      </Typography>
                    </Box>

                    <ToggleButtonGroup
                      value={chartView}
                      exclusive
                      onChange={(e, newView) => {
                        if (newView !== null) setChartView(newView);
                      }}
                      size="small"
                      sx={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: '24px',
                        padding: '2px',
                        border: '1px solid #e0e0e0',
                        display: 'flex',
                        '& .MuiToggleButton-root': {
                          textTransform: 'none',
                          px: 3,
                          py: 0.5,
                          border: 'none',
                          borderRadius: '24px !important',
                          color: 'text.secondary',
                          fontWeight: 500,
                          '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                          },
                        },
                        '& .MuiToggleButton-root.Mui-selected': {
                          backgroundColor: '#0066ff',
                          color: 'white',
                          '&:hover': {
                            backgroundColor: '#005ce6',
                          },
                        },
                      }}
                    >
                      <ToggleButton value="sessions">Sessions</ToggleButton>
                      <ToggleButton value="time">Time</ToggleButton>
                    </ToggleButtonGroup>
                  </Box>

                  {activityBreakdownError && (
                    <Alert severity="error" sx={{ mt: 2 }}>{activityBreakdownError}</Alert>
                  )}
                  {!activityBreakdownError && isLoadingActivityBreakdown && (
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                      Loading activity breakdown...
                    </Typography>
                  )}

                  {!activityBreakdownError && !isLoadingActivityBreakdown && (
                    <Box
                      className="dashboard-breakdown-content"
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        alignItems: 'center',
                        gap: 6,
                        mt: 2,
                        px: { md: 2 },
                      }}
                    >
                      <Box
                        className="dashboard-breakdown-chart"
                        role="img"
                        aria-label="Activity breakdown chart"
                        sx={{
                          background: breakdown.gradient,
                          flexShrink: 0,
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Box
                          className="dashboard-breakdown-chart-hole"
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'white',
                            textAlign: 'center'
                          }}
                        >
                        <Typography
                          variant="h4"
                          fontWeight={700}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            lineHeight: 1,
                            width: '100%',
                            minWidth: 0,
                            minHeight: '2rem',
                            textAlign: 'center',
                            whiteSpace: 'nowrap',
                            fontSize: breakdownTotalFontSize || { xs: '1.5rem', sm: '2rem' },
                          }}
                        >
                            {chartView === 'sessions' 
                              ? breakdown.segments.reduce((acc, curr) => acc + (curr.total || 0), 0)
                              : breakdownTimeTotal
                            }
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                            {chartView === 'sessions' ? 'Sessions' : 'Total Time'}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ flex: 1, width: '100%', pl: { md: 4 } }}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            mb: 2,
                            width: '100%',
                            maxWidth: '600px',
                          }}
                        >
                          <Typography
                            component="span"
                            variant="caption"
                            color="text.secondary"
                            fontWeight={600}
                            sx={{
                              textTransform: 'uppercase',
                              letterSpacing: 0.5,
                            }}
                          >
                            Activity Types
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <Typography
                              component="span"
                              variant="caption"
                              color="text.secondary"
                              fontWeight={600}
                              sx={{
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                                width: '40px',
                                textAlign: 'right',
                              }}
                            >
                              %
                            </Typography>
                            <Typography
                              component="span"
                              variant="caption"
                              color="text.secondary"
                              fontWeight={600}
                              sx={{
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                                minWidth: '90px',
                                textAlign: 'right',
                              }}
                            >
                              {chartView === 'sessions' ? 'Sessions' : 'Time'}
                            </Typography>
                          </Box>
                        </Box>
                        {breakdown.segments.map((segment) => {
                          const duration = segment.duration || 0;
                          const hours = Math.floor(duration / 60);
                          const minutes = duration % 60;

                          return (
                            <Box
                              key={segment.value}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                mb: 2.5,
                                width: '100%',
                                maxWidth: '600px'
                              }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
                              <Box
                                sx={{
                                  width: 12,
                                  height: 12,
                                  borderRadius: '50%',
                                  backgroundColor: segment.color,
                                  flexShrink: 0
                                }}
                              />
                              <Typography variant="body2" fontWeight={500} color="text.primary">
                                {segment.label}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ width: '40px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}
                              >
                                {segment.percentage}%
                              </Typography>

                              <Typography
                                component="span"
                                variant="body2"
                                fontWeight={600}
                                color="text.primary"
                                sx={{
                                  minWidth: '90px',
                                  display: chartView === 'time' ? 'grid' : 'block',
                                  gridTemplateColumns: chartView === 'time'
                                    ? `${maxBreakdownHourDigits}ch 1ch 0.5ch 2ch 1ch`
                                    : undefined,
                                  alignItems: 'baseline',
                                  justifyContent: chartView === 'time' ? 'end' : 'start',
                                  textAlign: 'right',
                                  fontVariantNumeric: 'tabular-nums',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {chartView === 'sessions'
                                  ? (segment.total !== undefined ? segment.total : 0)
                                  : (
                                    <>
                                      <Box component="span" sx={{ textAlign: 'right' }}>
                                        {hours || ''}
                                      </Box>
                                      <Box component="span">
                                        {hours ? 'h' : ''}
                                      </Box>
                                      <Box component="span" aria-hidden="true" />
                                      {' '}
                                      <Box component="span" sx={{ textAlign: 'right' }}>
                                        {String(minutes).padStart(2, '0')}
                                      </Box>
                                      <Box component="span">m</Box>
                                    </>
                                  )
                                }
                              </Typography>
                            </Box>
                          </Box>
                          );
                        })}
                      </Box>
                    </Box>
                  )}
                </Paper>
              </Box>
            </>
          )}
        </Box>
      </Box >
    </Box >
  );
};

export default Dashboard;
