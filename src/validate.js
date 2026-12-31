'use strict';

const { today, isValidDate } = require('./dates');

const NOTE_MAX = 500;

function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function inRange(value, min, max) {
  return value >= min && value <= max;
}

const RULES = {
  date: {
    required: true,
    check(value) {
      if (!isValidDate(value)) return 'must be a real date in YYYY-MM-DD format';
      if (value > today()) return 'must not be in the future';
      return null;
    },
  },
  weightKg: {
    required: true,
    check: (v) => (isNumber(v) && v > 0 && v <= 500 ? null : 'must be a number greater than 0 and at most 500'),
  },
  steps: {
    required: true,
    check: (v) => (Number.isInteger(v) && inRange(v, 0, 100000) ? null : 'must be an integer between 0 and 100000'),
  },
  sleepHours: {
    required: true,
    check: (v) => (isNumber(v) && inRange(v, 0, 24) ? null : 'must be a number between 0 and 24'),
  },
  waterGlasses: {
    required: true,
    check: (v) => (Number.isInteger(v) && inRange(v, 0, 50) ? null : 'must be an integer between 0 and 50'),
  },
  note: {
    required: false,
    check: (v) => (typeof v === 'string' && v.length <= NOTE_MAX ? null : `must be a string of at most ${NOTE_MAX} characters`),
  },
};

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Returns { errors, entry }. errors lists every failed field; entry is set only when errors is empty.
function validateEntry(body) {
  const errors = [];

  for (const field of Object.keys(body)) {
    if (!Object.prototype.hasOwnProperty.call(RULES, field)) {
      errors.push({ field, message: 'is not an allowed field' });
    }
  }

  const entry = {};
  for (const [field, rule] of Object.entries(RULES)) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) {
      if (rule.required) errors.push({ field, message: 'is required' });
      continue;
    }
    const message = rule.check(body[field]);
    if (message) errors.push({ field, message });
    else entry[field] = body[field];
  }

  return errors.length ? { errors, entry: null } : { errors, entry };
}

module.exports = { validateEntry, isPlainObject };
