import { useState, forwardRef } from 'react';
import { Button, Form } from 'react-bootstrap';
import { trackExercise } from '../api';
import 'bootstrap/dist/css/bootstrap.min.css';
import IconButton from '@material-ui/core/IconButton';
import DirectionsRunIcon from '@material-ui/icons/DirectionsRun';
import BikeIcon from '@material-ui/icons/DirectionsBike';
import PoolIcon from '@material-ui/icons/Pool';
import FitnessCenterIcon from '@material-ui/icons/FitnessCenter';
import OtherIcon from '@material-ui/icons/HelpOutline';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import CalendarTodayTwoToneIcon from '@material-ui/icons/CalendarTodayTwoTone';

// Custom datepicker input component to prevent manual typing,
// which can cause an invalid date to be replaced with a valid date
const DatePickerReadOnlyInput = forwardRef((props, ref) => (
  <Form.Control
    ref={ref}
    {...props}
    style={{
      width: "130px",
      paddingLeft: "10px"
    }}
    readOnly />
));

const TrackExercise = ({ currentUser }) => {
  const [state, setState] = useState({
    exerciseType: '',
    description: '',
    duration: 0,
    date: new Date(),
  });

  const [message, setMessage] = useState('');

  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const totalDuration = (hours * 60) + minutes;

  const onSubmit = async (e) => {
    e.preventDefault();

    const dataToSubmit = {
      username: currentUser,
      ...state,
      duration: totalDuration,
    };

    try {
      const response = await trackExercise(dataToSubmit);
      console.log(response.data);

      setState({
        exerciseType: '',
        description: '',
        duration: 0,
        date: new Date(),
      });
      setHours(0);
      setMinutes(0);

      setMessage('Activity logged successfully! Well done!');
      setTimeout(() => setMessage(''), 2000);

    } catch (error) {
      console.error('There was an error logging your activity!', error);
    }
  };

  return (
    <div>
      <h3>Track exercise</h3>
      <Form onSubmit={onSubmit} style={{ maxWidth: '400px', margin: 'auto' }}>

        <Form.Group controlId="formDate" className="form-margin">
          <Form.Label>Date:</Form.Label>
          <DatePicker
            selected={state.date}
            onChange={(date) => setState({ ...state, date })}
            dateFormat="dd/MM/yyyy"
            maxDate={new Date()}
            customInput={<DatePickerReadOnlyInput />}
            showIcon
            icon={
              <CalendarTodayTwoToneIcon
                style={{
                  position: 'absolute',
                  right: '0',
                }}
              />}
            toggleCalendarOnIconClick
          />
        </Form.Group>

        <div style={{ marginBottom: '20px' }}>
          <IconButton color={state.exerciseType === 'Running' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Running' })}>
            <DirectionsRunIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Cycling' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Cycling' })}>
            <BikeIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Swimming' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Swimming' })}>
            <PoolIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Gym' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Gym' })}>
            <FitnessCenterIcon fontSize="large" />
          </IconButton>
          <IconButton color={state.exerciseType === 'Other' ? "primary" : "default"} onClick={() => setState({ ...state, exerciseType: 'Other' })}>
            <OtherIcon fontSize="large" />
          </IconButton>
        </div>

        <Form.Group controlId="description" style={{ marginBottom: '20px' }}>
          <Form.Label>Description:</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            required
            value={state.description}
            onChange={(e) => setState({ ...state, description: e.target.value })}
          />
        </Form.Group>

        {/* Duration group */}
        <div className="duration-section"
          style={{
            marginBottom: '40px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            padding: '15px',
          }}
        >
          <Form.Label>Duration (in minutes):</Form.Label>

          <div
            style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center',
            }}
          >
            <Form.Group controlId="hours">
              <Form.Label>Hours:</Form.Label>

              <Form.Select
                value={hours}
                style={{ width: '100px' }}
                onChange={(e) =>
                  setHours(Number(e.target.value))
                }
              >
                {Array.from({ length: 24 }, (_, i) => i).map((hour) => (
                  <option key={hour} value={hour}>
                    {hour}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group controlId="minutes">
              <Form.Label>
                Minutes:
              </Form.Label>

              <Form.Select
                value={minutes}
                style={{ width: '100px' }}
                onChange={(e) =>
                  setMinutes(Number(e.target.value))
                }
              >
                {Array.from({ length: 60 }, (_, i) => i).map((minute) => (
                  <option key={minute} value={minute}>
                    {minute}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </div>
        </div>

        <Button variant="success" type="submit">
          Save activity
        </Button>
      </Form>
      {message && <p style={{ color: 'green' }}>{message}</p>}
    </div>
  );
};

export default TrackExercise;
