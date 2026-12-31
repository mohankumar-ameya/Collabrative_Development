# Health Tracker API — Specification v1.2

Status: v1.1 built and tested on `main` · v1.2 (CSV export, monthly summary) ready for build on `feature/export` · Owner: Architect
Repo: https://github.com/mohankumar-ameya/Collabrative_Development

## 1. What the user wants

A small HTTP JSON API to log one health entry per day (weight, steps, sleep,
water, optional note), read and delete entries, and get a summary of the last
7 days. v1.2 adds: export all entries as CSV in one call, and a monthly
summary like the weekly one. Node + Express, data stored in a JSON file, starts with `npm start` on
port 3000.

## 2. Done when

- [ ] `npm install && npm start` starts the server on port 3000 (or `PORT`).
- [ ] `POST /entries` creates an entry (201) or updates the existing one for that date (200).
- [ ] `GET /entries` lists all entries, sorted by date ascending.
- [ ] `GET /entries/:date` returns one entry, or 404.
- [ ] `DELETE /entries/:date` deletes one entry (204), or 404.
- [ ] `GET /summary/weekly` returns average weight, total steps and average sleep for the 7-day window.
- [ ] Every invalid input returns 400 with the error shape in §6. Every missing date returns 404.
- [ ] Data survives a server restart (stored in the JSON file).
- [ ] All edge cases in §7 behave as written.
- [ ] v1.2: `GET /export.csv` downloads all entries as one CSV file (§5).
- [ ] v1.2: `GET /summary/monthly` returns the same summary fields for one calendar month (§5).

## 3. Technology choices

| Choice | Reason |
|---|---|
| Node.js 20 LTS | Current LTS; the user asked for Node. |
| Express 4 | The user asked for Express; stable and well known. |
| `express.json()` body parser | Built in; no extra dependency. |
| Hand-written validation (`src/validate.js`) | Only six fields; a library adds more than it saves. |
| `fs/promises` + one JSON file | The user asked for JSON file storage; no database to install. |
| Atomic write (write temp file, then `rename`) | A crash during a write cannot corrupt the file. |
| Hand-written CSV writer (`src/csv.js`) | Six fixed columns and RFC 4180 quoting are ~20 lines; no library needed. |
| No other runtime dependencies | Keep it small. Test dev-dependencies are the test team's choice. |

## 4. Data model

One entry:

```json
{
  "date": "2026-12-30",
  "weightKg": 72.5,
  "steps": 8432,
  "sleepHours": 7.5,
  "waterGlasses": 8,
  "note": "Felt good"
}
```

| Field | Type | Required | Rule |
|---|---|---|---|
| `date` | string | yes | Format `YYYY-MM-DD`; must be a real calendar date (no `2026-02-30`); must not be after today (server local date). |
| `weightKg` | number | yes | `> 0` and `<= 500`. |
| `steps` | integer | yes | `>= 0` and `<= 100000`. |
| `sleepHours` | number | yes | `>= 0` and `<= 24`. |
| `waterGlasses` | integer | yes | `>= 0` and `<= 50`. |
| `note` | string | no | Max 500 characters. Empty string is allowed. If absent, the field is left out of the stored entry. |

Rules for all fields:
- Numbers must be JSON numbers. Strings such as `"72.5"` are rejected (400).
- `true`, `false` and `null` are rejected for every field, including `note`.
- Unknown fields are rejected (400). This catches typos such as `weight`.
- `date` is the key. There is at most one entry per date.

### Storage file

- Path: `data/entries.json` by default; override with env `DATA_FILE`
  (lets tests use a temp file).
- Content: a JSON object keyed by date, e.g. `{ "2026-12-30": { ...entry } }`.
- If the file or folder does not exist, treat the store as empty on read and
  create it on the first write.
- If the file exists but is not valid JSON, the server logs an error and exits
  on start-up with a non-zero exit code. It must not overwrite the file.
- `data/` is in `.gitignore`.

## 5. API

Base URL: `http://localhost:3000`. All request and response bodies are JSON,
except `GET /export.csv` (CSV on success, JSON errors).

| Method | Path | Success | Errors |
|---|---|---|---|
| POST | `/entries` | 201 created / 200 updated; body = stored entry | 400 |
| GET | `/entries` | 200; body = array of entries, date ascending (`[]` if none) | — |
| GET | `/entries/:date` | 200; body = entry | 400 bad date, 404 |
| DELETE | `/entries/:date` | 204, no body | 400 bad date, 404 |
| GET | `/summary/weekly` | 200; body = summary | 400 bad `end` |
| GET | `/summary/monthly` | 200; body = monthly summary (v1.2) | 400 bad `month` |
| GET | `/export.csv` | 200; body = CSV of all entries (v1.2) | — |
| GET | `/health` | 200, `{ "status": "ok" }` | — |

### POST /entries (upsert)

- Body is the full entry (§4). An update **replaces** the whole entry for that
  date; there is no partial update. A note left out on update is removed.
- 201 if the date did not exist, 200 if it did. The response body is the
  stored entry in both cases.

### GET /entries/:date and DELETE /entries/:date

- `:date` must follow the date rules in §4 except "not after today" (a future
  date simply returns 404). Bad format or impossible date → 400 `INVALID_DATE`.

### GET /summary/weekly

- Window: 7 calendar days ending on `end`, inclusive (`end - 6` … `end`).
- `end` is an optional query parameter `YYYY-MM-DD`; default is today (server
  local date). It exists so tests are deterministic. Invalid → 400 `INVALID_DATE`.
- Only entries inside the window count. Days with no entry are skipped, not
  counted as zero.

Response:

```json
{
  "startDate": "2026-12-25",
  "endDate": "2026-12-31",
  "entryCount": 5,
  "averageWeightKg": 72.3,
  "totalSteps": 41200,
  "averageSleepHours": 7.2
}
```

- Averages are rounded to 1 decimal place: `Math.round(x * 10) / 10`.
- No entries in the window: `entryCount: 0`, `averageWeightKg: null`,
  `totalSteps: 0`, `averageSleepHours: null`.

### GET /summary/monthly (v1.2)

- Window: one **calendar month**, first day to last day inclusive
  (`2026-02` → `2026-02-01` … `2026-02-28`; leap years handled).
  Calendar month, not "last 30 days", because that is what "monthly" means
  to a person reading a log.
- `month` is an optional query parameter `YYYY-MM` (month `01`–`12`, exactly
  two digits). Default is the current month (server local date). Invalid →
  400 `INVALID_DATE`. A future month is allowed and returns the empty summary.
- Counting, averages, rounding and the empty case are exactly as in the
  weekly summary. Reuse the same calculation code.

Response:

```json
{
  "month": "2026-12",
  "startDate": "2026-12-01",
  "endDate": "2026-12-31",
  "entryCount": 20,
  "averageWeightKg": 72.4,
  "totalSteps": 168000,
  "averageSleepHours": 7.1
}
```

### GET /export.csv (v1.2)

- Returns **all** entries in one response. No query parameters.
- Headers: `Content-Type: text/csv; charset=utf-8` and
  `Content-Disposition: attachment; filename="health-entries.csv"`.
- Body starts with a UTF-8 BOM (bytes `EF BB BF`, JS `'\uFEFF'`) so Excel
  shows non-ASCII notes correctly.
- First line is the header, exactly:
  `date,weightKg,steps,sleepHours,waterGlasses,note`
- Then one line per entry, sorted by date ascending. Line ending is CRLF
  (`\r\n`, RFC 4180), including after the last line.
- Numbers are written as JavaScript `String(value)` (e.g. `72.5`, `8000`).
- Missing `note` → empty field. Empty-string note → empty field.
- Quoting (RFC 4180): a field is wrapped in double quotes if it contains a
  comma, a double quote, CR (`\r`) or LF (`\n`); double quotes inside are
  doubled (`He said "hi"` → `"He said ""hi"""`). Other fields are not quoted.
- Spreadsheet formula protection: if a note starts with `=`, `+`, `-`, `@`,
  tab (`\t`) or CR (`\r`), prefix it with a single quote `'` before quoting.
  Stops Excel from running the note as a formula (OWASP CSV injection).
- Empty store → 200 with the BOM and the header line only.

Example (two entries):

```
date,weightKg,steps,sleepHours,waterGlasses,note
2026-12-29,72.5,8000,7.5,8,"Walked, then gym"
2026-12-30,72.3,9500,7,8,
```

## 6. Errors

Every error uses one shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request body is invalid",
    "details": [
      { "field": "steps", "message": "must be an integer between 0 and 100000" }
    ]
  }
}
```

| Status | `code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Any field rule fails. `details` lists **every** failed field, not only the first. |
| 400 | `INVALID_JSON` | Body is not valid JSON, or is not a JSON object (array, string, number). |
| 400 | `INVALID_DATE` | The `:date` path parameter, the `end` query parameter or the `month` query parameter is bad. |
| 404 | `NOT_FOUND` | No entry for that date. Message: `No entry for <date>`. |
| 404 | `NOT_FOUND` | Unknown route. Message: `Route not found`. |
| 413 | `PAYLOAD_TOO_LARGE` | Request body is larger than 100 KB (Express `express.json()` default limit). Message: `Request body is too large`. |
| 500 | `INTERNAL_ERROR` | Unexpected failure (e.g. disk write fails). No stack trace in the body. |

`details` is present only for `VALIDATION_ERROR`.

## 7. Edge cases

| Case | Expected |
|---|---|
| Same date posted twice | Second call returns 200 and replaces the entry; the list still has one entry for that date. |
| `date: "2026-02-30"` or `"2026-2-3"` | 400 `VALIDATION_ERROR`. |
| `date` = tomorrow | 400 `VALIDATION_ERROR`. |
| `steps: 100.5` | 400 (must be an integer). |
| `weightKg: 0` or `-1` | 400. |
| `sleepHours: 24` | Accepted. `24.1` → 400. |
| `weightKg: "72"` | 400 (string, not number). |
| Empty body `{}` | 400 `VALIDATION_ERROR` listing all five required fields. |
| Body `[]`, a string, or malformed JSON | 400 `INVALID_JSON`. |
| Body larger than 100 KB (e.g. 200 000-character note) | 413 `PAYLOAD_TOO_LARGE`. Never 500. Server keeps running. |
| `Content-Type` is not `application/json` (e.g. `text/plain`) | Body is not parsed and is treated as `{}` → 400 `VALIDATION_ERROR` listing all five required fields. Never 201, never 500. |
| Extra field `"mood": "ok"` | 400 `VALIDATION_ERROR`. |
| `note` of 501 characters | 400. |
| `GET /entries/2026-13-01` | 400 `INVALID_DATE`. |
| `GET /entries/2020-01-01` with no entry | 404 `NOT_FOUND`. |
| `DELETE` the same date twice | First 204, second 404. |
| Weekly summary on an empty store | 200 with `entryCount: 0` and nulls as in §5. |
| Entry on `end - 7` | Not counted. `end - 6` is counted. |
| Server restart | All entries still present. |
| `GET /summary/monthly?month=2026-02` | Window `2026-02-01` … `2026-02-28`. `2028-02` → ends `2028-02-29`. |
| `month=2026-13`, `2026-1`, `2026-00`, `abc`, `2026-02-01` | 400 `INVALID_DATE`. |
| `month` absent | Current month (server local date). |
| Entry on the last day of the month / first day of next month | Counted / not counted. |
| Monthly summary, no entries in that month | 200, `entryCount: 0`, nulls as in weekly. |
| `GET /export.csv` on empty store | 200, BOM + header line only. |
| Note containing `,` `"` or a line break | Field quoted; inner `"` doubled; line break kept inside the quotes. |
| Note `=SUM(A1)` | CSV field is `'=SUM(A1)`. |
| Entry without `note` | Last field empty; line still has 6 fields (5 commas). |
| CSV row count | Header + exactly one line per entry, same order as `GET /entries`. |

## 8. Project layout

```
package.json          "start": "node src/server.js"
src/server.js         reads PORT (default 3000), calls app.listen
src/app.js            builds and exports the Express app (no listen); tests import this
src/routes/entries.js /entries routes
src/routes/summary.js /summary/weekly, /summary/monthly
src/routes/export.js  /export.csv (v1.2)
src/csv.js            entries → CSV text: quoting, formula protection, BOM (v1.2)
src/store.js          load / save JSON file, atomic write, DATA_FILE
src/validate.js       entry and date validation; returns a list of field errors
src/dates.js          today (local), date parsing, window calculation
src/errors.js         error helpers + error-handling middleware
.gitignore            node_modules/, data/
README.md             how to run; every endpoint with one curl example
```

`src/app.js` must export the app without calling `listen`, so tests can use it
directly.

## 9. Out of scope

- Authentication, users, multiple people.
- Partial update (`PATCH`), pagination, filtering, sort options.
- Unit conversion (lbs etc.); time zones other than server local time.
- Other summaries (yearly, trends, water totals); date-range filters on export.
- Other export formats (JSON file, Excel `.xlsx`); CSV import.
- Database, Docker, deployment, front end.
- Concurrency control beyond one process with sequential file writes.

## 10. Build tasks (push after each)

| # | Task | Done when |
|---|---|---|
| T1 | Scaffold: `package.json`, `src/server.js`, `src/app.js`, `GET /health`, unknown-route 404 + error middleware (§6), `.gitignore` | `npm start` → `GET /health` returns `{"status":"ok"}`; unknown route returns the 404 shape. |
| T2 | `src/store.js`: load/save, atomic write, `DATA_FILE`, missing-file and bad-JSON behaviour (§4) | Entries written are read back after a restart. |
| T3 | `src/validate.js` + `src/dates.js` + `POST /entries` upsert (201/200) | All POST rows in §7 behave as written. |
| T4 | `GET /entries`, `GET /entries/:date`, `DELETE /entries/:date` | Sorted list; 200/204/400/404 as in §5 and §7. |
| T5 | `GET /summary/weekly` with `end` | Window and rounding as in §5; empty-window case. |
| T6 | `README.md` | A new person can run and call every endpoint from it. |

### v1.2 tasks — branch `feature/export`

| # | Task | Done when |
|---|---|---|
| T7 | `src/csv.js` + `GET /export.csv` | Headers, BOM, header line, CRLF, quoting, formula protection and empty store as in §5; CSV rows in §7 pass. |
| T8 | `GET /summary/monthly` with `month`; share the summary calculation with weekly | Window, validation and empty case as in §5; monthly rows in §7 pass; weekly results unchanged. |
| T9 | `README.md`: add both endpoints with one curl example each | A new person can download the CSV and get a monthly summary from it. |
