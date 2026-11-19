import {
  Avatar,
  Alert,
  Box,
  Button,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  BarChartOutlined,
  DashboardOutlined,
  DirectionsRun,
  DirectionsBike,
  ExpandMore,
  FitnessCenter,
  Logout,
  MenuBookOutlined,
  MoreHoriz,
  Pool,
} from '@mui/icons-material';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { getActivityBreakdown, getRecentExercises } from '../api';
import logo from '../img/CFG_logo.png';
import LogoutConfirmationDialog from './LogoutConfirmationDialog';
import './dashboard.css';

const navigationItems = [
  { label: 'Home', path: '/dashboard', Icon: DashboardOutlined },
  { label: 'Track', path: '/trackExercise', Icon: DirectionsRun },
  { label: 'Statistics', path: '/statistics', Icon: BarChartOutlined },
  { label: 'Journal', path: '/journal', Icon: MenuBookOutlined },
];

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

const Dashboard = ({ currentUser, onLogout, children }) => {
  const [accountMenuAnchor, setAccountMenuAnchor] = useState(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [recentExercises, setRecentExercises] = useState([]);
  const [recentExercisesError, setRecentExercisesError] = useState('');
  const [isLoadingRecentExercises, setIsLoadingRecentExercises] = useState(false);
  const [activityBreakdown, setActivityBreakdown] = useState([]);
  const [activityBreakdownError, setActivityBreakdownError] = useState('');
  const [isLoadingActivityBreakdown, setIsLoadingActivityBreakdown] = useState(false);
  const accountMenuOpen = Boolean(accountMenuAnchor);
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date());
  const breakdown = createBreakdown(activityBreakdown);

  useEffect(() => {
    if (children || !currentUser) return undefined;

    let isMounted = true;
    setRecentExercisesError('');
    setRecentExercises([]);
    setIsLoadingRecentExercises(true);
    setActivityBreakdownError('');
    setActivityBreakdown([]);
    setIsLoadingActivityBreakdown(true);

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

    loadRecentExercises();
    loadActivityBreakdown();
    return () => {
      isMounted = false;
    };
  }, [children, currentUser]);

  return (
    <Box className="dashboard">
      <Box component="aside" className="dashboard-sidebar">
        <Box component="img" src={logo} alt="Code First Girls" className="dashboard-logo" />
        <Stack component="nav" spacing={1} aria-label="Main navigation">
          {navigationItems.map(({ label, path, Icon }) => (
            <Button
              key={label}
              component={NavLink}
              to={path}
              end={path === '/dashboard'}
              className="dashboard-nav-link"
              startIcon={<Icon />}
            >
              {label}
            </Button>
          ))}
        </Stack>
      </Box>

      <Box component="main" className="dashboard-main">
        <Box component="header" className="dashboard-header">
          <Box />
          <Button
            className="dashboard-account-button"
            aria-label={`${currentUser} account menu`}
            aria-controls={accountMenuOpen ? 'dashboard-account-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={accountMenuOpen ? 'true' : undefined}
            onClick={(event) => setAccountMenuAnchor(event.currentTarget)}
            endIcon={<ExpandMore />}
          >
            <Avatar className="dashboard-avatar">
              {currentUser?.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="body2">Hi, {currentUser}</Typography>
          </Button>
          <Menu
            id="dashboard-account-menu"
            anchorEl={accountMenuAnchor}
            open={accountMenuOpen}
            onClose={() => setAccountMenuAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <MenuItem
              onClick={() => {
                setAccountMenuAnchor(null);
                setLogoutDialogOpen(true);
              }}
            >
              <Logout fontSize="small" sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Box>

        <Box className="dashboard-content">
          {children || (
            <>
              <Box className="dashboard-welcome">
                <Box>
                  <Typography component="h1" variant="h3">
                    {getGreeting()}, {currentUser}
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    Here&apos;s your activity overview:
                  </Typography>
                </Box>
                <Paper className="dashboard-date" elevation={0}>
                  <Typography variant="caption" color="text.secondary">Today</Typography>
                  <Typography variant="body2" fontWeight={600}>{today}</Typography>
                </Paper>
              </Box>

              <Box className="dashboard-overview-grid">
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
                        No activities yet. Track your first activity to see it here.
                      </Typography>
                      <Button component={NavLink} to="/trackExercise" variant="contained" sx={{ mt: 2 }}>
                        Track an activity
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
                                {exercise.description || 'No description'}
                              </Typography>
                            </Box>
                            <Typography className="dashboard-activity-duration" variant="body2" fontWeight={600}>
                              {exercise.duration} mins
                            </Typography>
                          </Box>
                        );
                      })}
                    </Box>
                  )}
                </Paper>

                <Paper className="dashboard-activity-breakdown" elevation={0}>
                  <Typography component="h2" variant="h6" className="dashboard-recent-title">
                    Activity breakdown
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

      <LogoutConfirmationDialog
        open={logoutDialogOpen}
        onCancel={() => setLogoutDialogOpen(false)}
        onConfirm={() => {
          setLogoutDialogOpen(false);
          onLogout();
        }}
      />
    </Box>
  );
};

export default Dashboard;
