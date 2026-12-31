# Health Tracker API — Test Plan v1

Spec: `docs/health-tracker-api-spec.md` (v1.2). Code under test: branch `feature/export` (use the latest commit; the handoff names it). Sections A-F cover v1.1 (main); section G-H cover v1.2 (CSV export, monthly summary).
Priority: **P1** critical, **P2** important, **P3** nice to have.

## Setup (read first)

- Install: `npm install` (run in the repo root)
- Start: `npm start` (port 3000; `PORT` env changes it)
- Base URL: `http://localhost:3000`
- Shell: PowerShell. Node 20+.

Start a clean server (keep it running in a second window or as a background job):

```powershell
$env:DATA_FILE = "$env:TEMP\ht-test.json"
Remove-Item $env:DATA_FILE -ErrorAction SilentlyContinue
npm start
```

**RESET** means: stop the server process (confirm port 3000 is free), delete `$env:TEMP\ht-test.json`, start it again with `DATA_FILE` set as above. Then check `req GET /entries` returns `200 []`. If not, RESET failed: stop and fix before running the case. Never reuse a server started before `git pull`.

Paste this helper once into the shell you use for the test calls. It prints `<status> <body>`:

```powershell
function req($m, $p, $b) {
  $u = "http://localhost:3000$p"
  try {
    if ($null -ne $b) { $r = Invoke-WebRequest -Uri $u -Method $m -Body ([Text.Encoding]::UTF8.GetBytes($b)) -ContentType 'application/json; charset=utf-8' -UseBasicParsing }
    else { $r = Invoke-WebRequest -Uri $u -Method $m -UseBasicParsing }
    "$([int]$r.StatusCode) $($r.Content)"
  } catch {
    "$([int]$_.Exception.Response.StatusCode) $($_.ErrorDetails.Message)"
  }
}
```

For the CSV cases, paste this second helper. It downloads `/export.csv` to a file and sets `$bom` (first 3 bytes as hex), `$txt` (body after the BOM) and `$hdr` (response headers):

```powershell
function csvget {
  $script:hdr = curl.exe -s -D - -o "$env:TEMP\e.csv" http://localhost:3000/export.csv
  $b = [IO.File]::ReadAllBytes("$env:TEMP\e.csv")
  $script:bom = ($b[0..2] | % { '{0:X2}' -f $_ }) -join ' '
  $script:txt = [Text.Encoding]::UTF8.GetString($b, 3, $b.Length - 3)
}
$HDR = "date,weightKg,steps,sleepHours,waterGlasses,note"
```

Valid body used in many cases (call it `OK`):
`{"date":"2026-01-10","weightKg":72.5,"steps":8000,"sleepHours":7.5,"waterGlasses":8,"note":"Felt good"}`

Error shape (spec §6): `{"error":{"code":"...","message":"..."[,"details":[{"field","message"}]]}}`.
Cases run in order on the same server unless a case says RESET. Record actual status and body for every case.

---

## A. Core CRUD

### TC01 (P1) Health check
`req GET /health`
Expected: `200 {"status":"ok"}`

### TC02 (P1) Create entry
RESET, then:
`req POST /entries '{"date":"2026-01-10","weightKg":72.5,"steps":8000,"sleepHours":7.5,"waterGlasses":8,"note":"Felt good"}'`
Expected: `201` and body exactly the same six fields as sent.

### TC03 (P1) Same date updates (upsert, full replace)
`req POST /entries '{"date":"2026-01-10","weightKg":73,"steps":9000,"sleepHours":8,"waterGlasses":9}'`
then `req GET /entries`
Expected: POST → `200`, body has no `note` field. GET → array with exactly 1 item (date 2026-01-10, weightKg 73, steps 9000, no `note`).

### TC04 (P1) Get one by date
`req GET /entries/2026-01-10`
Expected: `200` and the entry from TC03.

### TC05 (P1) List is sorted by date ascending
Post dates 2026-01-12, 2026-01-11 (same valid values, any numbers), then `req GET /entries`
Expected: `200`, array of 3 with dates in order `2026-01-10`, `2026-01-11`, `2026-01-12`.

### TC06 (P1) Delete, then missing, then delete again
`req DELETE /entries/2026-01-11` ; `req GET /entries/2026-01-11` ; `req DELETE /entries/2026-01-11`
Expected: `204` (empty body) ; `404` code `NOT_FOUND`, message `No entry for 2026-01-11` ; `404` `NOT_FOUND`.

### TC07 (P2) List on empty store
RESET, then `req GET /entries`
Expected: `200 []`

---

## B. Validation (all expect `400` with the §6 shape)

### TC08 (P1) Empty object lists every required field
`req POST /entries '{}'`
Expected: `400` `VALIDATION_ERROR`; `details` contains fields `date`, `weightKg`, `steps`, `sleepHours`, `waterGlasses` (5 items, not `note`).

### TC09 (P1) Bad dates
Send OK with `date` set to each: `2026-02-30`, `2026-2-3`, `20260110`, `""`, `2026-13-01`, a number `20260110`.
Expected: each `400` `VALIDATION_ERROR`, `details` field `date`.

### TC10 (P1) Future date rejected, today accepted
```powershell
$t = (Get-Date).ToString('yyyy-MM-dd'); $n = (Get-Date).AddDays(1).ToString('yyyy-MM-dd')
req POST /entries ('{"date":"'+$n+'","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1}')
req POST /entries ('{"date":"'+$t+'","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1}')
```
Expected: first `400` `VALIDATION_ERROR` (field `date`); second `201`.

### TC11 (P1) Boundary values accepted
Valid date each time (use `2026-02-01` to `2026-02-05`), values: `weightKg` 500; `steps` 100000; `sleepHours` 24; `waterGlasses` 50; and `steps` 0, `sleepHours` 0, `waterGlasses` 0 with `weightKg` 0.1.
Expected: all `201`.

### TC12 (P1) Boundary values rejected
One field changed per call, rest valid: `weightKg` 0, -1, 500.1; `steps` -1, 100001, 100.5; `sleepHours` 24.1, -0.1; `waterGlasses` -1, 51, 2.5.
Expected: each `400` `VALIDATION_ERROR` with `details` naming only the changed field.

### TC13 (P1) Wrong types rejected
Send OK with one field replaced by: `"weightKg":"72"`, `"steps":"8000"`, `"weightKg":null`, `"steps":true`, `"sleepHours":false`, `"note":null`, `"note":123`, `"weightKg":[72]`, `"date":null`.
Expected: each `400` `VALIDATION_ERROR` naming that field.

### TC14 (P1) Unknown field rejected
OK plus `"mood":"ok"`; also OK with typo `"weight":70` instead of `weightKg`.
Expected: `400` `VALIDATION_ERROR`; first lists `mood`; second lists `weight` (not allowed) and `weightKg` (required).

### TC15 (P2) Several errors at once
`req POST /entries '{"date":"bad","weightKg":-5,"steps":1.5,"sleepHours":99,"waterGlasses":"x","extra":1}'`
Expected: `400` `VALIDATION_ERROR`; `details` has 6 items: `date`, `weightKg`, `steps`, `sleepHours`, `waterGlasses`, `extra`.

### TC16 (P2) Note rules
OK with note of exactly 500 chars (`'a'*500`); with 501 chars; with `""`; with `<script>alert(1)</script> é 日本 😀`.
Expected: 500 → `200` or `201`; 501 → `400` (field `note`); `""` → `200` or `201` and `note` is `""` in the response; special-characters note → success and returned unchanged by `GET /entries/<date>`.

### TC17 (P1) Bad JSON body
`req POST /entries '{"date":'` ; `req POST /entries '[]'` ; `req POST /entries '"abc"'` ; `req POST /entries '123'` ; `req POST /entries 'null'`
Expected: each `400` code `INVALID_JSON`.

### TC18 (P3) Wrong Content-Type
```powershell
curl.exe -s -w " %{http_code}" -X POST http://localhost:3000/entries -H "Content-Type: text/plain" -d "{\"date\":\"2026-03-01\",\"weightKg\":70,\"steps\":1,\"sleepHours\":1,\"waterGlasses\":1}"
```
Expected: `400` `VALIDATION_ERROR` (body not parsed). Must NOT be `201` and must NOT be `500`.

---

## C. Path and 404 handling

### TC19 (P1) Bad date in path
`req GET /entries/2026-13-01` ; `req GET /entries/abc` ; `req DELETE /entries/2026-02-30`
Expected: each `400` code `INVALID_DATE`.

### TC20 (P1) Valid date, no entry; future date
`req GET /entries/2020-01-01` ; `req GET /entries/2099-01-01` ; `req DELETE /entries/2099-01-01`
Expected: each `404` code `NOT_FOUND`, message `No entry for <date>`.

### TC21 (P2) Unknown route and wrong method
`req GET /nope` ; `req POST /summary/weekly '{}'` ; `req PUT /entries/2026-01-10 '{}'`
Expected: each `404` code `NOT_FOUND`, message `Route not found`.

---

## D. Weekly summary

### TC22 (P1) Empty store
RESET, then `req GET '/summary/weekly?end=2026-01-31'`
Expected: `200 {"startDate":"2026-01-25","endDate":"2026-01-31","entryCount":0,"averageWeightKg":null,"totalSteps":0,"averageSleepHours":null}`

### TC23 (P1) Window edges: `end-7` excluded, `end-6` included, `end` included, `end+1` excluded
Post (all with waterGlasses 1):
- 2026-01-24 weightKg 100, steps 50000, sleepHours 10
- 2026-01-25 weightKg 70, steps 1000, sleepHours 6
- 2026-01-31 weightKg 71, steps 2000, sleepHours 7
- 2026-02-01 weightKg 100, steps 50000, sleepHours 10

`req GET '/summary/weekly?end=2026-01-31'`
Expected: `200 {"startDate":"2026-01-25","endDate":"2026-01-31","entryCount":2,"averageWeightKg":70.5,"totalSteps":3000,"averageSleepHours":6.5}`

### TC24 (P1) Rounding to 1 decimal; missing days not counted as zero
Post 2026-03-05 (weightKg 70, sleepHours 7, steps 100), 2026-03-06 (70, 7, 100), 2026-03-07 (71, 8, 100). Days 03-01 to 03-04 have no entry.
`req GET '/summary/weekly?end=2026-03-07'`
Expected: `200`, `entryCount` 3, `averageWeightKg` 70.3, `totalSteps` 300, `averageSleepHours` 7.3, `startDate` `2026-03-01`.

### TC25 (P1) Bad `end`
`req GET '/summary/weekly?end=2026-13-01'` ; `req GET '/summary/weekly?end=abc'` ; `req GET '/summary/weekly?end='` ; `req GET '/summary/weekly?end=2026-01-01&end=2026-01-02'`
Expected: each `400` code `INVALID_DATE`.

### TC26 (P2) Default end is today
`req GET /summary/weekly` after posting an entry dated today (see TC10)
Expected: `200`; `endDate` = today (local), `startDate` = today minus 6 days, `entryCount` >= 1.

### TC27 (P2) Window crosses month and year boundary
Post 2025-12-30 (weightKg 80, steps 10, sleepHours 8) and 2026-01-02 (weightKg 82, steps 20, sleepHours 6), other fields valid. `req GET '/summary/weekly?end=2026-01-05'`
Expected: `200`, `startDate` `2025-12-30`, `endDate` `2026-01-05`; counts include these two (use RESET first for exact numbers): `entryCount` 2, `averageWeightKg` 81, `totalSteps` 30, `averageSleepHours` 7.

---

## E. Storage and start-up

### TC28 (P1) Data survives restart
Note the output of `req GET /entries`, stop the server, start it again with the same `DATA_FILE`, run `req GET /entries` again.
Expected: both outputs are identical. `Get-Content $env:DATA_FILE` is valid JSON, an object keyed by date.

### TC29 (P1) Corrupt data file is not overwritten
Stop server. `Set-Content $env:TEMP\ht-bad.json '{bad'` then
`$env:DATA_FILE="$env:TEMP\ht-bad.json"; npm start; echo "exit=$LASTEXITCODE"; Get-Content $env:TEMP\ht-bad.json`
Expected: error logged, process exits non-zero, file content is still `{bad`.

### TC30 (P2) Missing file and missing folder
`$env:DATA_FILE="$env:TEMP\ht-new\sub\e.json"; npm start`, then `req GET /entries`, then post OK, then `Test-Path $env:DATA_FILE`
Expected: starts without error; `[]`; `201`; `True`.

### TC31 (P3) `PORT` env
`$env:PORT=3100; npm start` then `curl.exe -s http://localhost:3100/health`
Expected: `{"status":"ok"}`.

---

## F. Security and robustness

### TC32 (P1) Prototype pollution key in body
`req POST /entries '{"__proto__":{"admin":true},"date":"2026-05-01","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1}'`
then `req GET /entries/2026-05-01`, then `req GET /health`
Expected: POST `400` `VALIDATION_ERROR` (field `__proto__` not allowed); never `500`. GET `404`. Health `200`.

### TC33 (P1) Special path values and traversal
`req GET /entries/__proto__` ; `req GET /entries/constructor` ; `req GET '/entries/..%2F..%2Fpackage.json'` ; `req DELETE /entries/%00` ; `req GET "/entries/2026-01-10'%20OR%201=1"`
Expected: each `400` `INVALID_DATE` (or `404` `NOT_FOUND` for the traversal path). Never `200`, never `500`.

### TC34 (P1) Oversized body gets a client error, not a crash
```powershell
$big = '{"date":"2026-05-02","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":"' + ('a' * 200000) + '"}'
req POST /entries $big
req GET /health
```
Expected (spec v1.1): `413` code `PAYLOAD_TOO_LARGE` (not `400`) with the §6 error shape. `500 INTERNAL_ERROR` is a defect. Second call `200`. Needs code at `fe380ab` or newer; restart the server after pulling.

### TC35 (P2) No information leaks
Check `(Invoke-WebRequest http://localhost:3000/health -UseBasicParsing).Headers` and the body of any 400/404/500 from earlier cases.
Expected: no `X-Powered-By` header; error bodies contain no stack trace (`at ` lines), file paths or `node_modules`.

### TC36 (P2) Stored text is returned as data
Post OK with `"note":"<img src=x onerror=alert(1)>"`, then `(Invoke-WebRequest http://localhost:3000/entries/2026-01-10 -UseBasicParsing).Headers['Content-Type']`
Expected: Content-Type starts with `application/json`; note returned unchanged.

### TC37 (P3) Parallel writes keep the file valid
RESET, then:
```powershell
$jobs = 1..20 | % { $d = '2026-04-{0:d2}' -f $_; Start-Job -ArgumentList $d { param($d) Invoke-RestMethod -Method Post -Uri http://localhost:3000/entries -ContentType application/json -Body ('{"date":"'+$d+'","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1}') } }
$jobs | Wait-Job | Receive-Job | Out-Null
(Invoke-RestMethod http://localhost:3000/entries).Count
Get-Content $env:DATA_FILE -Raw | ConvertFrom-Json | Out-Null; "valid=$?"
```
Expected: `20` and `valid=True`. (Spec: concurrency is out of scope beyond sequential writes; report a failure as a finding, not a blocker.)

---

## G. CSV export (spec v1.2, `GET /export.csv`)

Use the helper `csvget` and `$HDR` from Setup. Each case starts with RESET unless it says otherwise.

### TC38 (P1) Status and headers
RESET, post one valid entry, then `curl.exe -s -i http://localhost:3000/export.csv`
Expected: `HTTP/1.1 200`; header `Content-Type: text/csv; charset=utf-8`; header `Content-Disposition: attachment; filename="health-entries.csv"`.

### TC39 (P1) Empty store: BOM and header only
RESET, then `csvget; $bom; $txt -ceq ($HDR + "`r`n")`
Expected: `EF BB BF` then `True`.

### TC40 (P1) Content, order, CRLF, missing note, number format
RESET. Post 2026-12-30 (weightKg 72.3, steps 9500, sleepHours 7, waterGlasses 8, no note) first, then 2026-12-29 (weightKg 72.5, steps 8000, sleepHours 7.5, waterGlasses 8, note `Walked, then gym`). Then:
```powershell
csvget
$exp = $HDR + "`r`n" + "2026-12-29,72.5,8000,7.5,8,`"Walked, then gym`"`r`n" + "2026-12-30,72.3,9500,7,8,`r`n"
$txt -ceq $exp
```
Expected: `True` (date ascending, CRLF after every line including the last, quoted comma note, empty last field with 5 commas, `7` not `7.0`).

### TC41 (P1) RFC 4180 quoting
RESET. Post three entries (other fields valid) with these notes (JSON as written): 2026-11-01 `"He said \"hi\""`; 2026-11-02 `"line1\nline2"`; 2026-11-03 `""`. Then `csvget; $txt`
Expected: line for 11-01 ends with `"He said ""hi"""`; the 11-02 note is `"line1` + real line break + `line2"` (inside quotes); the 11-03 line ends with a comma and nothing after it (no quotes). Header + exactly 3 records.

### TC42 (P1) Formula protection (CSV injection)
RESET. Post notes on 2026-10-01..2026-10-07: `=SUM(A1)`, `+1`, `-1`, `@x`, `\tx` (JSON tab escape), `a=b`, `=1,2`. Then `csvget; $txt`
Expected, in order: `'=SUM(A1)` ; `'+1` ; `'-1` ; `'@x` ; `'` + TAB + `x` ; `a=b` (no prefix) ; `"'=1,2"` (prefix first, then quoted because of the comma). No field starts with `=`, `+`, `-`, `@` or TAB.

### TC43 (P1) One line per entry, same order as the list
RESET. Post 5 entries in random date order. Then:
```powershell
csvget
$lines = $txt.TrimEnd("`r`n") -split "`r`n"
$lines.Count
(Invoke-RestMethod http://localhost:3000/entries).date -join ','
($lines[1..($lines.Count-1)] | % { $_.Split(',')[0] }) -join ','
```
Expected: `6`; the last two lines are identical date lists.

### TC44 (P2) Non-ASCII notes
RESET. Post 2026-09-01 with `"note":"caf\u00e9 \u65e5\u672c"`. Then `csvget; $txt.Contains("caf" + [char]0xE9 + " " + [char]0x65E5 + [char]0x672C)`
Expected: `True` and `$bom` is `EF BB BF`.

### TC45 (P2) Export follows changes; wrong method
RESET. Post 2 entries. Update one (new steps), delete the other, then `csvget; $txt`. Then `req POST /export.csv '{}'`
Expected: CSV has header + 1 line with the updated steps; the deleted date is absent. POST ? `404` `NOT_FOUND`, message `Route not found`.

### TC46 (P2) Number formatting at limits
RESET. Post 2026-08-01: weightKg 0.1, steps 100000, sleepHours 24, waterGlasses 50, and 2026-08-02: weightKg 500, steps 0, sleepHours 0, waterGlasses 0. Then `csvget; $txt`
Expected lines: `2026-08-01,0.1,100000,24,50,` and `2026-08-02,500,0,0,0,` (no exponent, no trailing `.0`).

### TC47 (P2) Export survives restart
With entries from TC40 loaded, run `csvget; $txt` and save it as `$a`. Restart the server with the same `DATA_FILE`. Run `csvget; $txt -ceq $a`
Expected: `True`.

### TC48 (P3) Large export
RESET. Post 300 entries (dates from 2024-01-01 onward, one per day, valid values), then `Measure-Command { csvget }`, `($txt.TrimEnd("`r`n") -split "`r`n").Count`
Expected: line count `301`; export takes under 2 seconds; `GET /health` still `200`.

---

## H. Monthly summary (spec v1.2, `GET /summary/monthly?month=YYYY-MM`)

### TC49 (P1) Calendar month window and edges
RESET. Post (all waterGlasses 1): 2026-01-31 (weightKg 100, steps 50000, sleepHours 10); 2026-02-01 (70, 1000, 6); 2026-02-28 (71, 2000, 7); 2026-03-01 (100, 50000, 10).
`req GET '/summary/monthly?month=2026-02'`
Expected: `200 {"month":"2026-02","startDate":"2026-02-01","endDate":"2026-02-28","entryCount":2,"averageWeightKg":70.5,"totalSteps":3000,"averageSleepHours":6.5}`

### TC50 (P1) Month lengths and leap year
Post 2024-02-29 (weightKg 80, steps 100, sleepHours 8, waterGlasses 1). Then `req GET '/summary/monthly?month=2024-02'` ; `req GET '/summary/monthly?month=2026-04'` ; `req GET '/summary/monthly?month=2026-12'`
Expected: first `endDate` `2024-02-29`, `entryCount` 1, `averageWeightKg` 80, `totalSteps` 100, `averageSleepHours` 8; second `startDate` `2026-04-01`, `endDate` `2026-04-30`; third `endDate` `2026-12-31`.

### TC51 (P1) Invalid `month`
`req GET '/summary/monthly?month=2026-13'` ; `...month=2026-1` ; `...month=2026-00` ; `...month=abc` ; `...month=2026-02-01` ; `...month=` ; `...month=2026-002` ; `...month=02-2026` ; `...month=2026-02&month=2026-03`
(each as `req GET '/summary/monthly?month=<value>'`)
Expected: each `400` code `INVALID_DATE`, ?6 shape, no stack trace.

### TC52 (P1) Empty and future month
RESET. `req GET '/summary/monthly?month=2026-05'` ; `req GET '/summary/monthly?month=2099-01'`
Expected: each `200` with `entryCount` 0, `averageWeightKg` null, `totalSteps` 0, `averageSleepHours` null; `month`, `startDate`, `endDate` match the request (`2099-01-01` ? `2099-01-31`).

### TC53 (P2) Default is the current month
Post an entry dated today, then `req GET /summary/monthly`
Expected: `200`; `month` = current local `yyyy-MM` (`(Get-Date).ToString('yyyy-MM')`); `startDate` is the first day of this month; `endDate` is the last day; `entryCount` >= 1.

### TC54 (P2) Rounding and skipped days
RESET. Post in 2026-06: 06-03 (weightKg 70, sleepHours 7, steps 100), 06-15 (70, 7, 100), 06-30 (71, 8, 100); waterGlasses 1. `req GET '/summary/monthly?month=2026-06'`
Expected: `entryCount` 3, `averageWeightKg` 70.3, `totalSteps` 300, `averageSleepHours` 7.3 (missing days are not zeros).

### TC55 (P2) Header or parameter injection
`req GET '/summary/monthly?month=2026-02%0d%0aX-Evil:1'` ; `req GET "/summary/monthly?month=2026-02'%20OR%201=1"` ; `req GET '/summary/monthly?month[]=2026-02'`
Expected: each `400` `INVALID_DATE`. Response has no `X-Evil` header. Never `500`.

### TC56 (P1) Regression: v1.1 behavior unchanged on `feature/export`
Run TC01-TC37 again on this branch, restart the server after the pull, strict RESET.
Expected: all pass as before (weekly summary results identical; the shared calculation did not change them).

---

Total: 56 cases, 36 P1.
