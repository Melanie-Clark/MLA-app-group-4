import { useState } from 'react';
import { Box, Button, Stack } from '@mui/material';
import {
  BarChartOutlined,
  DashboardOutlined,
  DirectionsRun,
  MenuBookOutlined,
} from '@mui/icons-material';
import LogoutConfirmationDialog from './LogoutConfirmationDialog';
import { NavLink } from 'react-router-dom';
import logo from '../img/CFG_logo.png';
import './Sidebar.css';

const navigationItems = [
  { label: 'Dashboard', path: '/dashboard', end: true, Icon: DashboardOutlined },
  { label: 'Log Activity', path: '/logActivity', Icon: DirectionsRun },
  { label: 'Statistics', path: '/statistics', Icon: BarChartOutlined },
  { label: 'Journal', path: '/journal', Icon: MenuBookOutlined },
];

const Sidebar = ({ currentUser, onLogout }) => {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleCancelLogout = () => setShowLogoutConfirm(false);
  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    onLogout();
  };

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

      <LogoutConfirmationDialog
        open={showLogoutConfirm}
        onCancel={handleCancelLogout}
        onConfirm={handleConfirmLogout}
      />
    </Box>
  );
};

export default Sidebar;