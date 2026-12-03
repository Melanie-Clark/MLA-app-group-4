import { useState, useEffect } from 'react';
import { getWeeklyStats } from '../api';
import { Button } from 'react-bootstrap';
import moment from 'moment';
import './Journal.css';

const Journal = ({ currentUser, onLogout }) => {
  const [startDate, setStartDate] = useState(moment().startOf('week').toDate());
  const [endDate, setEndDate] = useState(moment().endOf('week').toDate());
  const [exercises, setExercises] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchExercises = async () => {
      try {
        const response = await getWeeklyStats(
          moment(startDate).format('YYYY-MM-DD'),
          moment(endDate).format('YYYY-MM-DD')
        );
        setError('');
        if (response.data.stats && Array.isArray(response.data.stats)) {
          setExercises(response.data.stats);
        } else {
          console.error('Unexpected response structure:', response.data);
          setExercises([]);
        }
      } catch (err) {
        setExercises([]);
        if (err.response?.status === 401) {
          // No token (session from before tokens existed), or it is invalid/expired - log in again
          onLogout?.();
        } else {
          console.error('Failed to fetch exercises', err);
          setError('Unable to load your journal right now.');
        }
      }
    };

    fetchExercises();
  }, [currentUser, startDate, endDate, onLogout]);

  const goToPreviousWeek = () => {
    setStartDate(moment(startDate).subtract(1, 'weeks').startOf('week').toDate());
    setEndDate(moment(endDate).subtract(1, 'weeks').endOf('week').toDate());
  };

  const goToNextWeek = () => {
    setStartDate(moment(startDate).add(1, 'weeks').startOf('week').toDate());
    setEndDate(moment(endDate).add(1, 'weeks').endOf('week').toDate());
  };

  return (
    <div className="journal-container">
      <h4>Weekly Exercise Journal</h4>
      <br></br>
      <div className="date-range">
        <Button className="button-small" onClick={goToPreviousWeek}>&larr; Previous</Button>
        <span>{moment(startDate).format('YYYY-MM-DD')} to {moment(endDate).format('YYYY-MM-DD')}</span>
        <Button className="button-small" onClick={goToNextWeek}>Next &rarr;</Button>
        </div>
      <ul>
        {error ? (
          <li role="alert">{error}</li>
        ) : exercises && exercises.length > 0 ? (
          exercises.map((exercise, index) => (
            <li key={index} className="exercise-journal-data">
              {exercise.exerciseType} - {exercise.totalDuration} minutes
            </li>
          ))
        ) : (
          <li>No exercises found for this period.</li>
        )}
      </ul>
    </div>
  );
};

export default Journal;