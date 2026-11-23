import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import NavbarComponent from './components/navbar';
import TrackExercise from './components/trackExercise';
import Statistics from './components/statistics';
import Footer from './components/footer';
import Login from './components/login';
import ForgotPassword from './components/forgotPassword';
import ResetPassword from './components/resetPassword';
import Journal from './components/journal';
import Dashboard from './components/dashboard';

const AppNavbar = ({ isLoggedIn, currentUser, onLogout }) => {
  const location = useLocation();

  const pagesWithNewNavigation = [
    '/dashboard',
    '/trackExercise',
    '/journal',
  ];

  if (!isLoggedIn || pagesWithNewNavigation.includes(location.pathname)) {
    return null;
  }

  return (
    <NavbarComponent
      currentUser={currentUser}
      onLogout={onLogout}
    />
  );
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    sessionStorage.getItem('isLoggedIn') === 'true' || false
  );

  const [currentUser, setCurrentUser] = useState(
    sessionStorage.getItem('currentUser') || ''
  );

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser('');
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('currentUser');
  };

  const handleLogin = (username) => {
    setIsLoggedIn(true);
    setCurrentUser(username);
    sessionStorage.setItem('isLoggedIn', 'true');
    sessionStorage.setItem('currentUser', username);
  };

  return (
    <div className="App">
      <Router>

        <AppNavbar
          isLoggedIn={isLoggedIn}
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        <div className="componentContainer">
          <Routes>
            <Route path="/login" element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />} />
            <Route path="/signup" element={<Navigate to="/login" replace />} />
            <Route path="/dashboard" element={isLoggedIn ? <Dashboard currentUser={currentUser} onLogout={handleLogout} /> : <Navigate to="/login" />} />
            <Route path="/forgot-password" element={isLoggedIn ? <Navigate to="/" /> : <ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/trackExercise" element={isLoggedIn ? <TrackExercise currentUser={currentUser} onLogout={handleLogout} /> : <Navigate to="/login" />} />
            <Route path="/statistics" element={isLoggedIn ? <Statistics currentUser={currentUser} /> : <Navigate to="/login" />} />
            <Route path="/journal" element={isLoggedIn ? <Journal currentUser={currentUser} onLogout={handleLogout} />
                  : <Navigate to="/login" />
              }
            />
            <Route path="/" element={<Navigate to={isLoggedIn ? '/dashboard' : '/login'} replace />} />
          </Routes>
        </div>
        <Footer />
      </Router>
    </div>
  );
}

export default App;
