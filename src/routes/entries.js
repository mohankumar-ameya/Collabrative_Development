'use strict';

const express = require('express');
const store = require('../store');
const { validateEntry, isPlainObject } = require('../validate');
const { HttpError, validationError } = require('../errors');

const router = express.Router();

// Express 4 does not catch rejected promises; pass them to the error middleware.
const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

router.post('/', wrap(async (req, res) => {
  if (!isPlainObject(req.body)) {
    throw new HttpError(400, 'INVALID_JSON', 'Request body must be a valid JSON object');
  }
  const { errors, entry } = validateEntry(req.body);
  if (errors.length) throw validationError(errors);

  const existed = await store.put(entry);
  res.status(existed ? 200 : 201).json(entry);
}));

module.exports = router;
