import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  BarChartOutlined,
  DashboardOutlined,
  DirectionsRun,
  Logout,
  MenuBookOutlined,
} from '@mui/icons-material';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import logo from '../img/CFG_logo.png';
import './dashboard.css';

const navigationItems = [
  { label: 'Home', path: '/', Icon: DashboardOutlined },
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

const Dashboard = ({ currentUser, onLogout }) => {
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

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
              end={path === '/'}
              className="dashboard-nav-link"
              startIcon={<Icon />}
            >
              {label}
            </Button>
          ))}
        </Stack>
        <Button
          className="dashboard-logout"
          startIcon={<Logout />}
          onClick={() => setLogoutDialogOpen(true)}
        >
          Logout
        </Button>
      </Box>

      <Box component="main" className="dashboard-main">
        <Box component="header" className="dashboard-header">
          <Box />
          <Stack direction="row" spacing={1} alignItems="center">
            <Avatar className="dashboard-avatar">
              {currentUser?.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="body2">{currentUser}</Typography>
          </Stack>
        </Box>

        <Box className="dashboard-content">
          <Box className="dashboard-welcome">
            <Box>
              <Typography component="h1" variant="h3">
                {getGreeting()}, {currentUser}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Here&apos;s your activity overview.
              </Typography>
            </Box>
            <Paper className="dashboard-date" elevation={0}>
              <Typography variant="caption" color="text.secondary">Today</Typography>
              <Typography variant="body2" fontWeight={600}>{today}</Typography>
            </Paper>
          </Box>

          <Paper className="dashboard-empty-state" elevation={0}>
            <Typography variant="h6">Ready to get moving?</Typography>
            <Typography color="text.secondary">
              Track your first activity to start building your overview.
            </Typography>
            <Button component={NavLink} to="/trackExercise" variant="contained" sx={{ mt: 2 }}>
              Track an activity
            </Button>
          </Paper>
        </Box>
      </Box>

      <Dialog
        open={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        aria-labelledby="dashboard-logout-title"
      >
        <DialogTitle id="dashboard-logout-title">Log out?</DialogTitle>
        <DialogContent>Are you sure you want to log out?</DialogContent>
        <DialogActions>
          <Button onClick={() => setLogoutDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={onLogout}
            color="error"
            variant="contained"
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Dashboard;
