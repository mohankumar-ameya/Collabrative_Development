'use strict';

const express = require('express');
const { notFoundRoute, errorHandler } = require('./errors');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(notFoundRoute);
  app.use(errorHandler);
  return app;
}

module.exports = createApp();
