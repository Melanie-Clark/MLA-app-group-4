import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './statistics.css';

const Statistics = ({ currentUser, onLogout }) => {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const url = `http://localhost:5050/stats/${encodeURIComponent(currentUser)}`;
    const token = sessionStorage.getItem('authToken');

    if (!token) {
      // Logged in before tokens existed (or token was cleared) - make them log in again
      onLogout?.();
      return;
    }

    axios.get(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(response => {
        setError('');
        setData(response.data.stats);
      })
      .catch(err => {
        if (err.response?.status === 401) {
          // Token missing, invalid or expired - send them back to the login page
          onLogout?.();
        } else if (err.response?.status === 403) {
          setError('You can only view your own statistics.');
        } else {
          console.error('There was an error fetching the data!', err);
          setError('Unable to load your statistics right now.');
        }
      });
  }, [currentUser, onLogout]);

  const currentUserData = data.find(item => item.username === currentUser);

  return (
    <div className="stats-container">
      <h4>Well done, {currentUser}! This is your overall effort:</h4>
      {error ? (
        <p role="alert">{error}</p>
      ) : currentUserData ? (
        currentUserData.exercises.map((item, index) => (
          <div key={index} className="exercise-data">
            <div><strong>{item.exerciseType}</strong></div>
            <div>Total Duration: {item.totalDuration} min</div>
          </div>
        ))
      ) : (
        <p>No data available</p>
      )}
    </div>
  );
};

export default Statistics;
