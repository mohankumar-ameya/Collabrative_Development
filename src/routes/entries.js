'use strict';

const express = require('express');
const store = require('../store');
const { isValidDate } = require('../dates');
const { validateEntry, isPlainObject } = require('../validate');
const { HttpError, validationError, invalidDate, notFound } = require('../errors');

const router = express.Router();

// Express 4 does not catch rejected promises; pass them to the error middleware.
const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

function dateParam(req) {
  const { date } = req.params;
  if (!isValidDate(date)) throw invalidDate('Date must be a real date in YYYY-MM-DD format');
  return date;
}

router.post('/', wrap(async (req, res) => {
  if (!isPlainObject(req.body)) {
    throw new HttpError(400, 'INVALID_JSON', 'Request body must be a valid JSON object');
  }
  const { errors, entry } = validateEntry(req.body);
  if (errors.length) throw validationError(errors);

  const existed = await store.put(entry);
  res.status(existed ? 200 : 201).json(entry);
}));

router.get('/', wrap(async (req, res) => {
  const entries = await store.all();
  entries.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  res.json(entries);
}));

router.get('/:date', wrap(async (req, res) => {
  const date = dateParam(req);
  const entry = await store.get(date);
  if (!entry) throw notFound(`No entry for ${date}`);
  res.json(entry);
}));

router.delete('/:date', wrap(async (req, res) => {
  const date = dateParam(req);
  const removed = await store.remove(date);
  if (!removed) throw notFound(`No entry for ${date}`);
  res.status(204).end();
}));

module.exports = router;
