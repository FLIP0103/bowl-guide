// Pure date, week and timer helpers for the Bowl guide page. No page or storage access.

const DEFAULT_WEEK = ['egg', 'chicken', 'chicken', 'egg', 'chicken', 'chicken', 'chicken'];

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
