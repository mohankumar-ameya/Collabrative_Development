'use strict';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function pad(n) {
  return String(n).padStart(2, '0');
}

// Today's date in the server's local time zone, as YYYY-MM-DD.
function today() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// True for a YYYY-MM-DD string that is a real calendar date (rejects 2026-02-30).
function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

// Adds whole days to a valid YYYY-MM-DD string. Uses UTC so DST cannot shift the result.
function addDays(value, days) {
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

// True for a YYYY-MM string with month 01-12.
function isValidMonth(value) {
  return typeof value === 'string' && MONTH_PATTERN.test(value);
}

// Current month in the server's local time zone, as YYYY-MM.
function currentMonth() {
  return today().slice(0, 7);
}

// First and last day of a valid YYYY-MM month. Day 0 of the next month is the last day (handles leap years).
function monthRange(month) {
  const [y, m] = month.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { startDate: `${month}-01`, endDate: `${month}-${pad(last)}` };
}

// Sort comparator for entries: oldest date first. YYYY-MM-DD strings sort as text.
function byDate(a, b) {
  return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
}

module.exports = { today, isValidDate, addDays, byDate, isValidMonth, currentMonth, monthRange };
