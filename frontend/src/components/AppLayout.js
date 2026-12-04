import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import LogoutConfirmationDialog from './LogoutConfirmationDialog';
import './AppLayout.css';

const AppLayout = ({ currentUser, handleLogout, children }) => {
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  // Opens logout confirmation dialog box
  const handleRequestLogout = () => {
    setLogoutDialogOpen(true);
  };

  return (
    <div className="app-layout">
      <Sidebar handleRequestLogout={handleRequestLogout} />
      <Header currentUser={currentUser} handleRequestLogout={handleRequestLogout} />
      {children}

      <LogoutConfirmationDialog
        open={logoutDialogOpen}
        onCancel={() => setLogoutDialogOpen(false)}
        onConfirm={() => {
          setLogoutDialogOpen(false);
          handleLogout();
        }}
      />

    </div>
  );
};

export default AppLayout;
