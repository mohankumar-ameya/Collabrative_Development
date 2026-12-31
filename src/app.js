'use strict';

const express = require('express');
const entriesRouter = require('./routes/entries');
const summaryRouter = require('./routes/summary');
const { notFoundRoute, errorHandler } = require('./errors');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/entries', entriesRouter);
  app.use('/summary', summaryRouter);

  app.use(notFoundRoute);
  app.use(errorHandler);
  return app;
}

module.exports = createApp();
