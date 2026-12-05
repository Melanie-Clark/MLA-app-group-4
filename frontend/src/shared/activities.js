import {
  DirectionsRun,
  DirectionsBike,
  FitnessCenter,
  Pool,
} from '@mui/icons-material';

export const ACTIVITY_ICONS = {
  Gym: { label: 'Gym', Icon: FitnessCenter, color: '#e9459b' },
  Running: { label: 'Running', Icon: DirectionsRun, color: '#4285f4' },
  Cycling: { label: 'Cycling', Icon: DirectionsBike, color: '#00a878' },
  Swimming: { label: 'Swimming', Icon: Pool, color: '#ff9800' },
};

export const ACTIVITY_TYPES = Object.keys(ACTIVITY_ICONS);

export const getActivityLabel = (activityType) => {
  const activity = ACTIVITY_ICONS[activityType];
  return activity ? activity.label : activityType || 'Other';
};
