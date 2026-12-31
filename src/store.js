'use strict';

const fs = require('fs/promises');
const path = require('path');

const DEFAULT_FILE = path.join(__dirname, '..', 'data', 'entries.json');

function dataFile() {
  return process.env.DATA_FILE ? path.resolve(process.env.DATA_FILE) : DEFAULT_FILE;
}

let entries = null; // in-memory copy of the file: { "YYYY-MM-DD": entry }
let loading = null;
let writeQueue = Promise.resolve();

async function readFile(file) {
  let text;
  try {
    text = await fs.readFile(file, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return {};
    throw err;
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    throw new Error(`Data file ${file} is not valid JSON: ${err.message}`);
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`Data file ${file} must contain a JSON object keyed by date`);
  }
  return data;
}

// Loads the file once. Throws if the file exists but cannot be used.
function load() {
  if (entries) return Promise.resolve(entries);
  if (!loading) {
    loading = readFile(dataFile())
      .then((data) => {
        entries = data;
        return entries;
      })
      .finally(() => {
        loading = null;
      });
  }
  return loading;
}

// Write to a temp file, then rename, so a crash cannot leave a half-written file.
async function writeAtomic(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  try {
    await fs.rename(tmp, file);
  } catch (err) {
    await fs.rm(tmp, { force: true });
    throw err;
  }
}

// Runs mutations one at a time; the in-memory copy changes only after the write succeeds.
function mutate(change) {
  const run = writeQueue.then(async () => {
    const current = await load();
    const next = { ...current };
    const result = change(next);
    await writeAtomic(dataFile(), next);
    entries = next;
    return result;
  });
  writeQueue = run.catch(() => {});
  return run;
}

async function all() {
  const data = await load();
  return Object.values(data);
}

async function get(date) {
  const data = await load();
  return Object.prototype.hasOwnProperty.call(data, date) ? data[date] : null;
}

// Returns true if the date already had an entry.
function put(entry) {
  return mutate((data) => {
    const existed = Object.prototype.hasOwnProperty.call(data, entry.date);
    data[entry.date] = entry;
    return existed;
  });
}

// Returns true if an entry was removed.
function remove(date) {
  return mutate((data) => {
    if (!Object.prototype.hasOwnProperty.call(data, date)) return false;
    delete data[date];
    return true;
  });
}

module.exports = { load, all, get, put, remove, dataFile };
