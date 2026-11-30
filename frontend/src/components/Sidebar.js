import { Box, Button, Stack } from '@mui/material';
import {
  BarChartOutlined,
  DashboardOutlined,
  DirectionsRun,
  MenuBookOutlined,
  Logout
} from '@mui/icons-material';
import { NavLink } from 'react-router-dom';
import logo from '../img/CFG_logo.png';
import './Sidebar.css';

const navigationItems = [
  { label: 'Dashboard', path: '/dashboard', end: true, Icon: DashboardOutlined },
  { label: 'Log Activity', path: '/logActivity', Icon: DirectionsRun },
  { label: 'Statistics', path: '/statistics', Icon: BarChartOutlined },
  { label: 'Journal', path: '/journal', Icon: MenuBookOutlined },
];

const Sidebar = ({ handleRequestLogout }) => {

  return (
    <Box component="aside" className="sidebar">
      <NavLink to="/dashboard" className="sidebar-logo-link" aria-label="Code First Girls logo">
        <Box component="img" src={logo} alt="Code First Girls" className="sidebar-logo" />
      </NavLink>
      <Stack component="nav" spacing={1} aria-label="Main navigation">
        {navigationItems.map(({ label, path, Icon }) => (
          <Button
            key={label}
            component={NavLink}
            to={path}
            end={path === '/dashboard'}
            className="sidebar-nav-link"
            startIcon={<Icon />}
          >
            {label}
          </Button>
        ))}
      </Stack>
      <Button 
        onClick={handleRequestLogout}
        className="sidebar-nav-link sidebar-logout-button"
        startIcon={<Logout />}
      >
        Logout
      </Button>

    </Box>
  );
};

export default Sidebar;