'use strict';

const BOM = '﻿';
const EOL = '\r\n';
const COLUMNS = ['date', 'weightKg', 'steps', 'sleepHours', 'waterGlasses', 'note'];
const FORMULA_START = /^[=+\-@\t\r]/;

// RFC 4180: quote fields containing comma, quote, CR or LF; double inner quotes.
function quote(text) {
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// A leading ' stops spreadsheets from running the note as a formula (CSV injection).
function noteField(note) {
  if (note === undefined || note === '') return '';
  return quote(FORMULA_START.test(note) ? `'${note}` : note);
}

function row(entry) {
  return [
    entry.date,
    String(entry.weightKg),
    String(entry.steps),
    String(entry.sleepHours),
    String(entry.waterGlasses),
    noteField(entry.note),
  ].join(',');
}

// Entries must already be sorted. Returns the full file text, BOM included.
function toCsv(entries) {
  const lines = [COLUMNS.join(','), ...entries.map(row)];
  return BOM + lines.map((line) => line + EOL).join('');
}

module.exports = { toCsv };
