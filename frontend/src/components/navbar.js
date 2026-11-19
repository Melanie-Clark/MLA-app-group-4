import React, { useState } from 'react';
import { Navbar, Nav } from 'react-bootstrap';
import LogoutConfirmationDialog from './LogoutConfirmationDialog';
import { useLocation, useNavigate } from 'react-router-dom';

const NavbarComponent = ({ currentUser, onLogout }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  if (pathname === '/' || pathname === '/dashboard' || pathname === '/trackExercise') {
    return null;
  }

  const handleLogoutClick = () => setShowLogoutConfirm(true);
  const handleCancelLogout = () => setShowLogoutConfirm(false);
  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    onLogout();
  };

  const onNavigate = (route) => {
    console.log('Navigating to:', route);  
    switch(route) {
      case 'TrackExercise':
        navigate('/trackExercise');
        break;
      case 'Statistics':
        navigate('/statistics');
        break;
      case 'Journal':
        navigate('/journal');
        break;
      default:
        console.error('Invalid route:', route);
    }
  };

  return (
    <Navbar className="nav-back custom-navbar" expand="lg">
      <Navbar.Toggle aria-controls="basic-navbar-nav" />
      <Navbar.Collapse id="basic-navbar-nav">
        <Nav className="mr-auto">
        <Nav>
          <Nav.Link className="custom-nav-link" onClick={() => onNavigate('TrackExercise')}>Track New Exercise</Nav.Link>
          <Nav.Link className="custom-nav-link" onClick={() => onNavigate('Statistics')}>Statistics</Nav.Link>
          <Nav.Link className="custom-nav-link" onClick={() => onNavigate('Journal')}>Weekly Journal</Nav.Link>
          <Nav.Link className="custom-nav-link" onClick={handleLogoutClick}>Logout</Nav.Link>
        </Nav>
        </Nav>
      </Navbar.Collapse>
      {currentUser && <span className="navbar-text ms-auto">Hi, {currentUser}</span>}

      <LogoutConfirmationDialog
        open={showLogoutConfirm}
        onCancel={handleCancelLogout}
        onConfirm={handleConfirmLogout}
      />
    </Navbar>
  );
};

export default NavbarComponent;