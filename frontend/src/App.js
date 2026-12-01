import { useCallback, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import AppLayout from './components/AppLayout';
import LogActivity from './components/LogActivity';
import Statistics from './components/Statistics';
import Footer from './components/Footer';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import Journal from './components/Journal';
import Dashboard from './components/Dashboard';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    sessionStorage.getItem('isLoggedIn') === 'true' || false
  );

  const [currentUser, setCurrentUser] = useState(
    sessionStorage.getItem('currentUser') || ''
  );

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    setCurrentUser('');
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('authToken');
  }, []);

  const handleLogin = (username, token) => {
    setIsLoggedIn(true);
    setCurrentUser(username);
    sessionStorage.setItem('isLoggedIn', 'true');
    sessionStorage.setItem('currentUser', username);
    if (token) {
      sessionStorage.setItem('authToken', token);
    }
  };

  const routeContent = (
    <div className="componentContainer">
      <Routes>
        <Route path="/login" element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />} />
        <Route path="/signup" element={<Navigate to="/login" replace />} />
        <Route path="/dashboard" element={isLoggedIn ? <Dashboard currentUser={currentUser} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/forgot-password" element={isLoggedIn ? <Navigate to="/" /> : <ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/logActivity" element={isLoggedIn ? <LogActivity currentUser={currentUser} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/statistics" element={isLoggedIn ? <Statistics currentUser={currentUser} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/journal" element={isLoggedIn ? <Journal currentUser={currentUser} /> : <Navigate to="/login" />} />
        <Route path="/" element={<Navigate to={isLoggedIn ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </div>
  );

  return (
    <div className="App">
      <Router>
        {isLoggedIn
          ? <AppLayout currentUser={currentUser} handleLogout={handleLogout}>{routeContent}</AppLayout>
          : routeContent}
        <Footer />
      </Router>
    </div>
  );
}

export default App;
