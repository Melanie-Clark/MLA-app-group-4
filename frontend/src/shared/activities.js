import {
  DirectionsRun,
  DirectionsBike,
  FitnessCenter,
  Grain,
  Pool,
} from '@mui/icons-material';

export const ACTIVITY_ICONS = {
  Gym: { label: 'Gym', Icon: FitnessCenter, color: '#e9459b' },
  Running: { label: 'Running', Icon: DirectionsRun, color: '#4285f4' },
  Cycling: { label: 'Cycling', Icon: DirectionsBike, color: '#00a878' },
  Swimming: { label: 'Swimming', Icon: Pool, color: '#ff9800' },
};

export const ACTIVITY_TYPES = Object.keys(ACTIVITY_ICONS);
export const OTHER_ACTIVITY_TYPE = 'Other';

const DEFAULT_ACTIVITY = { Icon: Grain, color: '#757575' };

export const getActivityDetails = (activityType) => {
  return ACTIVITY_ICONS[activityType] || DEFAULT_ACTIVITY;
};

export const getActivityLabel = (activityType) => {
  const activity = ACTIVITY_ICONS[activityType];
  return activity ? activity.label : activityType || OTHER_ACTIVITY_TYPE;
};
