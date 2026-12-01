// Sunnyrow Acres — the season calendar: 4 seasons of 7 days, 28 days a year.
// The calendar strip on screen shows every day; the season shapes growth and prices.
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', days: 7 },
  { name: 'Summer', color: '#f4b400', days: 7 },
  { name: 'Autumn', color: '#e07b39', days: 7 },
  { name: 'Winter', color: '#7fb3d5', days: 7 },
];
export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;

/** Season of a 1-based day number. */
export function seasonOfDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

/** Day number inside its season (1-7). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Short label for the calendar strip, e.g. "Sum 3". */
export function dayLabel(day) {
  const season = seasonOfDay(day);
  return `${season.name.slice(0, 3)} ${dayInSeason(day)}`;
}
