// Pure date, meal week, workout plan and timer helpers for the Daily page. No page or storage access.

const DEFAULT_WEEK = ['egg', 'chicken', 'chicken', 'egg', 'chicken', 'chicken', 'chicken'];
const DEFAULT_PLAN = { start: '2026-12-21', days: [false, false, true, false, true, false, true] };

function twoDigits(number) {
  return String(number).padStart(2, '0');
}

function dateKey(date) {
  return date.getFullYear() + '-' + twoDigits(date.getMonth() + 1) + '-' + twoDigits(date.getDate());
}

function dayType(week, date) {
  return week[date.getDay()];
}

function nextDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 12);
}

function isBalanced(week) {
  let chicken = 0;
  let egg = 0;
  for (const type of week) {
    if (type === 'chicken') chicken += 1;
    if (type === 'egg') egg += 1;
  }
  return chicken === 5 && egg === 2;
}

function cookStateForDay(saved, today) {
  if (saved && saved.date === today) return saved;
  return { date: today, ticks: {}, type: null };
}

function remainingSeconds(endTime, now) {
  return Math.max(0, Math.ceil((endTime - now) / 1000));
}

function formatTime(seconds) {
  return Math.floor(seconds / 60) + ':' + twoDigits(seconds % 60);
}

function dateFromKey(key) {
  const parts = key.split('-').map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2], 12);
}

function isStartDate(key) {
  if (typeof key !== 'string') return false;
  const date = dateFromKey(key);
  return dateKey(date) === key && date.getDay() === 1;
}

function dayNumber(date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

function workoutWeek(start, date) {
  return Math.max(1, Math.floor((dayNumber(date) - dayNumber(dateFromKey(start))) / 7) + 1);
}

function workoutNumbers(week) {
  const level = Math.min(week, 5);
  return { kneeMinutes: 9 + level, squats: 10 + 2 * level, pushUps: 7 + level, plankSeconds: 15 + 5 * level };
}

function nextWorkoutDay(days, date) {
  let next = date;
  for (let i = 0; i < 7; i += 1) {
    next = nextDay(next);
    if (days[next.getDay()]) return next;
  }
  return null;
}

function moveStateForDay(saved, today) {
  if (saved && saved.date === today) return saved;
  return { date: today, ticks: {} };
}
