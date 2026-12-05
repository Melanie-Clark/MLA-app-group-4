const formatDuration = (totalMinutes) => {
  if (!totalMinutes || totalMinutes <= 0) return '0 mins';

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} mins`;
  }

  const hourLabel = hours === 1 ? 'hour' : 'hours';
  return `${hours} ${hourLabel} ${minutes} mins`;
};

export default formatDuration;
