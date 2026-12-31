'use strict';

const express = require('express');
const store = require('../store');
const { today, isValidDate, addDays, isValidMonth, currentMonth, monthRange } = require('../dates');
const { invalidDate } = require('../errors');

const router = express.Router();

const round1 = (x) => Math.round(x * 10) / 10;

// Summary fields for entries dated startDate..endDate inclusive. Days without an entry are skipped.
async function summarize(startDate, endDate) {
  const inWindow = (await store.all()).filter((e) => e.date >= startDate && e.date <= endDate);
  const count = inWindow.length;
  const sum = (field) => inWindow.reduce((total, e) => total + e[field], 0);
  return {
    startDate,
    endDate,
    entryCount: count,
    averageWeightKg: count ? round1(sum('weightKg') / count) : null,
    totalSteps: sum('steps'),
    averageSleepHours: count ? round1(sum('sleepHours') / count) : null,
  };
}

router.get('/weekly', async (req, res, next) => {
  try {
    const { end: endParam } = req.query;
    if (endParam !== undefined && !isValidDate(endParam)) {
      throw invalidDate('Query parameter end must be a real date in YYYY-MM-DD format');
    }
    const endDate = endParam === undefined ? today() : endParam;
    res.json(await summarize(addDays(endDate, -6), endDate));
  } catch (err) {
    next(err);
  }
});

router.get('/monthly', async (req, res, next) => {
  try {
    const { month: monthParam } = req.query;
    if (monthParam !== undefined && !isValidMonth(monthParam)) {
      throw invalidDate('Query parameter month must be in YYYY-MM format with month 01-12');
    }
    const month = monthParam === undefined ? currentMonth() : monthParam;
    const { startDate, endDate } = monthRange(month);
    res.json({ month, ...(await summarize(startDate, endDate)) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
