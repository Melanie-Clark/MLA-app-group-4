import moment from 'moment';

export const getIsoWeekRange = (date = new Date()) => {
  const start = moment(date).startOf('isoWeek');
  const endExclusive = start.clone().add(1, 'week');

  return {
    start: start.toDate(),
    endExclusive: endExclusive.toDate(),
  };
};
