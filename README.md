# Health Tracker API

A small HTTP JSON API to log one health entry per day (weight, steps, sleep,
water, optional note), read and delete entries, get weekly and monthly
summaries, and export everything as CSV.
Data is stored in a JSON file. Full spec: [docs/health-tracker-api-spec.md](docs/health-tracker-api-spec.md).

## Run

Requires Node.js 20 or newer.

```bash
npm install
npm start
```

The server listens on `http://localhost:3000`.

| Env var | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `DATA_FILE` | `data/entries.json` | Path of the JSON data file (created on first write) |

If the data file exists but is not valid JSON, the server prints an error and
exits with code 1. It does not overwrite the file.

## Entry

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

| Field | Rule |
|---|---|
| `date` | Required. `YYYY-MM-DD`, a real date, not after today (server local time). |
| `weightKg` | Required. Number, `> 0` and `<= 500`. |
| `steps` | Required. Integer, `0`–`100000`. |
| `sleepHours` | Required. Number, `0`–`24`. |
| `waterGlasses` | Required. Integer, `0`–`50`. |
| `note` | Optional. String, at most 500 characters. |

Numbers must be JSON numbers (not strings). Unknown fields are rejected.

## Endpoints

### Health check

```bash
curl http://localhost:3000/health
# 200 {"status":"ok"}
```

### Create or update an entry — `POST /entries`

One entry per date. Posting the same date again replaces the whole entry.
Returns 201 when created, 200 when updated.

```bash
curl -X POST http://localhost:3000/entries \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-12-30","weightKg":72.5,"steps":8432,"sleepHours":7.5,"waterGlasses":8,"note":"Felt good"}'
```

### List entries — `GET /entries`

All entries, oldest date first (`[]` if none).

```bash
curl http://localhost:3000/entries
```

### Get one entry — `GET /entries/:date`

```bash
curl http://localhost:3000/entries/2026-12-30
# 200 entry, 404 if no entry, 400 if the date is invalid
```

### Delete one entry — `DELETE /entries/:date`

```bash
curl -X DELETE http://localhost:3000/entries/2026-12-30
# 204 no body, 404 if no entry, 400 if the date is invalid
```

### Weekly summary — `GET /summary/weekly`

Covers the 7 days ending on `end` (inclusive). `end` is optional and defaults
to today. Days without an entry are skipped. Averages are rounded to 1 decimal.

```bash
curl "http://localhost:3000/summary/weekly?end=2026-12-31"
```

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

With no entries in the window: `entryCount: 0`, `totalSteps: 0`, and both
averages are `null`.

### Monthly summary — `GET /summary/monthly`

Same fields as the weekly summary, for one calendar month (first to last day,
leap years included), plus `month`. `month` is optional (`YYYY-MM`, defaults to
the current month). A bad `month` returns 400 `INVALID_DATE`.

```bash
curl "http://localhost:3000/summary/monthly?month=2026-12"
```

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

### Export all entries as CSV — `GET /export.csv`

Downloads every entry in one file, oldest date first. UTF-8 with BOM, CRLF line
endings, RFC 4180 quoting. Notes starting with `=`, `+`, `-`, `@`, tab or CR get
a leading `'` so spreadsheets do not run them as formulas.

```bash
curl -o health-entries.csv http://localhost:3000/export.csv
```

```
date,weightKg,steps,sleepHours,waterGlasses,note
2026-12-29,72.5,8000,7.5,8,"Walked, then gym"
2026-12-30,72.3,9500,7,8,
```

## Errors

Every error has the same shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request body is invalid",
    "details": [{ "field": "steps", "message": "must be an integer between 0 and 100000" }]
  }
}
```

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | A field rule fails; `details` lists every failed field. |
| 400 | `INVALID_JSON` | Body is malformed JSON or not a JSON object. |
| 400 | `INVALID_DATE` | Bad `:date` path parameter, `end` or `month` query parameter. |
| 404 | `NOT_FOUND` | No entry for the date, or unknown route. |
| 413 | `PAYLOAD_TOO_LARGE` | Request body is larger than 100 KB. |
| 500 | `INTERNAL_ERROR` | Unexpected server failure. |
