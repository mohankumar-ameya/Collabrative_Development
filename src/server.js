'use strict';

const app = require('./app');
const store = require('./store');

const port = Number(process.env.PORT) || 3000;

async function start() {
  try {
    await store.load();
  } catch (err) {
    console.error(`Cannot start: ${err.message}`);
    process.exit(1);
  }
  app.listen(port, () => {
    console.log(`Health Tracker API listening on http://localhost:${port}`);
  });
}

start();
