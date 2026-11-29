import Sidebar from './Sidebar';
import Header from './Header';
import './AppLayout.css';

const AppLayout = ({ currentUser, onLogout, children }) => (
  <div className="app-layout">
    <Sidebar currentUser={currentUser} onLogout={onLogout} />
    <Header currentUser={currentUser} onLogout={onLogout} />
    {children}
  </div>
);

export default AppLayout;
