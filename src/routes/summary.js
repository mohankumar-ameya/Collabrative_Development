'use strict';

const express = require('express');
const store = require('../store');
const { today, isValidDate, addDays } = require('../dates');
const { invalidDate } = require('../errors');

const router = express.Router();

const round1 = (x) => Math.round(x * 10) / 10;

router.get('/weekly', async (req, res, next) => {
  try {
    const { end: endParam } = req.query;
    if (endParam !== undefined && !isValidDate(endParam)) {
      throw invalidDate('Query parameter end must be a real date in YYYY-MM-DD format');
    }
    const endDate = endParam === undefined ? today() : endParam;
    const startDate = addDays(endDate, -6);

    const inWindow = (await store.all()).filter((e) => e.date >= startDate && e.date <= endDate);
    const count = inWindow.length;
    const sum = (field) => inWindow.reduce((total, e) => total + e[field], 0);

    res.json({
      startDate,
      endDate,
      entryCount: count,
      averageWeightKg: count ? round1(sum('weightKg') / count) : null,
      totalSteps: sum('steps'),
      averageSleepHours: count ? round1(sum('sleepHours') / count) : null,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
