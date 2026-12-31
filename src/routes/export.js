'use strict';

const express = require('express');
const store = require('../store');
const { byDate } = require('../dates');
const { toCsv } = require('../csv');

const router = express.Router();

router.get('/export.csv', async (req, res, next) => {
  try {
    const entries = (await store.all()).sort(byDate);
    res.set('Content-Type', 'text/csv; charset=utf-8');
    res.set('Content-Disposition', 'attachment; filename="health-entries.csv"');
    res.send(toCsv(entries));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
