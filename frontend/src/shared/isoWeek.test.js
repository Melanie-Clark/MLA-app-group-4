import { getIsoWeekRange } from './isoWeek';

test('returns Monday midnight through the following Monday as an exclusive range', () => {
  const { start, endExclusive } = getIsoWeekRange(new Date(2026, 11, 6, 15, 30));

  expect(start).toEqual(new Date(2026, 10, 30));
  expect(endExclusive).toEqual(new Date(2026, 11, 7));
});
