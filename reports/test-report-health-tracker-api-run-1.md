# Health Tracker API Test Report - Run 1

- Branch: main
- Commit tested: 968e6e4
- Date: 2026-12-31 17:09:41 +05:30
- Total cases: 37
- Passed: 26
- Failed: 11
- Critical failed (P1): 7
- Inconclusive: 0

## Failed cases
### TC02 (P1)
- Command: `req POST /entries <OK>`
- Expected: 201 with same six fields
- Actual: 200 {"date":"2026-01-10","weightKg":72.5,"steps":8000,"sleepHours":7.5,"waterGlasses":8,"note":"Felt good"}

### TC03 (P1)
- Command: `POST then GET /entries`
- Expected: POST 200 upsert; GET one item no note
- Actual: 200 {"date":"2026-01-10","weightKg":73,"steps":9000,"sleepHours":8,"waterGlasses":9} || 200 [{"date":"2025-12-30","weightKg":80,"steps":10,"sleepHours":8,"waterGlasses":1},{"date":"2026-01-02","weightKg":82,"steps":20,"sleepHours":6,"waterGlasses":1},{"date":"2026-01-10","weightKg":73,"steps":9000,"sleepHours":8,"waterGlasses":9},{"date":"2026-01-12","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1},{"date":"2026-01-24","weightKg":100,"steps":50000,"sleepHours":10,"waterGlasses":1},{"date":"2026-01-25","weightKg":70,"steps":1000,"sleepHours":6,"waterGlasses":1},{"date":"2026-01-31","weightKg":71,"steps":2000,"sleepHours":7,"waterGlasses":1},{"date":"2026-02-01","weightKg":100,"steps":50000,"sleepHours":10,"waterGlasses":1},{"date":"2026-02-02","weightKg":70,"steps":100000,"sleepHours":1,"waterGlasses":1},{"date":"2026-02-03","weightKg":70,"steps":1,"sleepHours":24,"waterGlasses":1},{"date":"2026-02-04","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":50},{"date":"2026-02-05","weightKg":0.1,"steps":0,"sleepHours":0,"waterGlasses":0},{"date":"2026-02-13","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"},{"date":"2026-02-15","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":""},{"date":"2026-02-16","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":"<script>alert(1)</script> é �-��o� �Y~?"},{"date":"2026-03-05","weightKg":70,"steps":100,"sleepHours":7,"waterGlasses":1},{"date":"2026-03-06","weightKg":70,"steps":100,"sleepHours":7,"waterGlasses":1},{"date":"2026-03-07","weightKg":71,"steps":100,"sleepHours":8,"waterGlasses":1},{"date":"2026-04-01","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-02","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-03","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-04","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-05","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-06","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-07","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-08","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-09","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-10","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-11","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-12","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-13","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-14","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-15","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-16","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-17","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-18","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-19","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-20","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-12-31","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1}]

### TC05 (P1)
- Command: `post 01-12, 01-11 then GET /entries`
- Expected: 200 and dates sorted 10,11,12
- Actual: 200 [{"date":"2025-12-30","weightKg":80,"steps":10,"sleepHours":8,"waterGlasses":1},{"date":"2026-01-02","weightKg":82,"steps":20,"sleepHours":6,"waterGlasses":1},{"date":"2026-01-10","weightKg":73,"steps":9000,"sleepHours":8,"waterGlasses":9},{"date":"2026-01-11","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1},{"date":"2026-01-12","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1},{"date":"2026-01-24","weightKg":100,"steps":50000,"sleepHours":10,"waterGlasses":1},{"date":"2026-01-25","weightKg":70,"steps":1000,"sleepHours":6,"waterGlasses":1},{"date":"2026-01-31","weightKg":71,"steps":2000,"sleepHours":7,"waterGlasses":1},{"date":"2026-02-01","weightKg":100,"steps":50000,"sleepHours":10,"waterGlasses":1},{"date":"2026-02-02","weightKg":70,"steps":100000,"sleepHours":1,"waterGlasses":1},{"date":"2026-02-03","weightKg":70,"steps":1,"sleepHours":24,"waterGlasses":1},{"date":"2026-02-04","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":50},{"date":"2026-02-05","weightKg":0.1,"steps":0,"sleepHours":0,"waterGlasses":0},{"date":"2026-02-13","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"},{"date":"2026-02-15","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":""},{"date":"2026-02-16","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":"<script>alert(1)</script> é �-��o� �Y~?"},{"date":"2026-03-05","weightKg":70,"steps":100,"sleepHours":7,"waterGlasses":1},{"date":"2026-03-06","weightKg":70,"steps":100,"sleepHours":7,"waterGlasses":1},{"date":"2026-03-07","weightKg":71,"steps":100,"sleepHours":8,"waterGlasses":1},{"date":"2026-04-01","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-02","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-03","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-04","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-05","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-06","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-07","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-08","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-09","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-10","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-11","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-12","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-13","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-14","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-15","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-16","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-17","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-18","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-19","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-20","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-12-31","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1}]

### TC07 (P2)
- Command: `RESET; req GET /entries`
- Expected: 200 []
- Actual: 200 [{"date":"2025-12-30","weightKg":80,"steps":10,"sleepHours":8,"waterGlasses":1},{"date":"2026-01-02","weightKg":82,"steps":20,"sleepHours":6,"waterGlasses":1},{"date":"2026-01-10","weightKg":73,"steps":9000,"sleepHours":8,"waterGlasses":9},{"date":"2026-01-12","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1},{"date":"2026-01-24","weightKg":100,"steps":50000,"sleepHours":10,"waterGlasses":1},{"date":"2026-01-25","weightKg":70,"steps":1000,"sleepHours":6,"waterGlasses":1},{"date":"2026-01-31","weightKg":71,"steps":2000,"sleepHours":7,"waterGlasses":1},{"date":"2026-02-01","weightKg":100,"steps":50000,"sleepHours":10,"waterGlasses":1},{"date":"2026-02-02","weightKg":70,"steps":100000,"sleepHours":1,"waterGlasses":1},{"date":"2026-02-03","weightKg":70,"steps":1,"sleepHours":24,"waterGlasses":1},{"date":"2026-02-04","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":50},{"date":"2026-02-05","weightKg":0.1,"steps":0,"sleepHours":0,"waterGlasses":0},{"date":"2026-02-13","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"},{"date":"2026-02-15","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":""},{"date":"2026-02-16","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":"<script>alert(1)</script> é �-��o� �Y~?"},{"date":"2026-03-05","weightKg":70,"steps":100,"sleepHours":7,"waterGlasses":1},{"date":"2026-03-06","weightKg":70,"steps":100,"sleepHours":7,"waterGlasses":1},{"date":"2026-03-07","weightKg":71,"steps":100,"sleepHours":8,"waterGlasses":1},{"date":"2026-04-01","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-02","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-03","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-04","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-05","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-06","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-07","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-08","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-09","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-10","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-11","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-12","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-13","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-14","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-15","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-16","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-17","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-18","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-19","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-20","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-12-31","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1}]

### TC10 (P1)
- Command: `future then today post`
- Expected: 400 VALIDATION_ERROR then 201
- Actual: 400 {"error":{"code":"VALIDATION_ERROR","message":"Request body is invalid","details":[{"field":"date","message":"must not be in the future"}]}} || 200 {"date":"2026-12-31","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1}

### TC11 (P1)
- Command: `boundary accepted values`
- Expected: all 201
- Actual: 200,200,200,200,200

### TC16 (P2)
- Command: `note limits and special chars`
- Expected: 500 ok; 501 rejected; empty note kept; special chars preserved
- Actual: 200,400,200,200,200

### TC22 (P1)
- Command: `RESET; GET /summary/weekly?end=2026-01-31`
- Expected: 200 with empty summary object
- Actual: 200 {"startDate":"2026-01-25","endDate":"2026-01-31","entryCount":2,"averageWeightKg":70.5,"totalSteps":3000,"averageSleepHours":6.5}

### TC30 (P2)
- Command: `missing file/folder DATA_FILE path`
- Expected: starts; [] ; 201 ; file exists
- Actual: 200 [{"date":"2025-12-30","weightKg":80,"steps":10,"sleepHours":8,"waterGlasses":1},{"date":"2026-01-02","weightKg":82,"steps":20,"sleepHours":6,"waterGlasses":1},{"date":"2026-01-10","weightKg":73,"steps":9000,"sleepHours":8,"waterGlasses":9},{"date":"2026-01-12","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1},{"date":"2026-01-24","weightKg":100,"steps":50000,"sleepHours":10,"waterGlasses":1},{"date":"2026-01-25","weightKg":70,"steps":1000,"sleepHours":6,"waterGlasses":1},{"date":"2026-01-31","weightKg":71,"steps":2000,"sleepHours":7,"waterGlasses":1},{"date":"2026-02-01","weightKg":100,"steps":50000,"sleepHours":10,"waterGlasses":1},{"date":"2026-02-02","weightKg":70,"steps":100000,"sleepHours":1,"waterGlasses":1},{"date":"2026-02-03","weightKg":70,"steps":1,"sleepHours":24,"waterGlasses":1},{"date":"2026-02-04","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":50},{"date":"2026-02-05","weightKg":0.1,"steps":0,"sleepHours":0,"waterGlasses":0},{"date":"2026-02-13","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"},{"date":"2026-02-15","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":""},{"date":"2026-02-16","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1,"note":"<script>alert(1)</script> é �-��o� �Y~?"},{"date":"2026-03-05","weightKg":70,"steps":100,"sleepHours":7,"waterGlasses":1},{"date":"2026-03-06","weightKg":70,"steps":100,"sleepHours":7,"waterGlasses":1},{"date":"2026-03-07","weightKg":71,"steps":100,"sleepHours":8,"waterGlasses":1},{"date":"2026-04-01","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-02","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-03","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-04","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-05","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-06","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-07","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-08","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-09","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-10","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-11","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-12","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-13","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-14","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-15","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-16","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-17","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-18","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-19","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-04-20","weightKg":70,"steps":1,"sleepHours":7,"waterGlasses":1},{"date":"2026-12-31","weightKg":70,"steps":1,"sleepHours":1,"waterGlasses":1}] || 200 || exists=False

### TC34 (P1)
- Command: `oversized body then /health`
- Expected: 413 PAYLOAD_TOO_LARGE shape; health 200
- Actual: 500 {"error":{"code":"INTERNAL_ERROR","message":"Internal server error"}} || 200 {"status":"ok"}

### TC37 (P3)
- Command: `20 parallel posts; count and JSON validity`
- Expected: count 20 and valid=True
- Actual: count=39 valid=True jobError=False

## Passed cases
- TC01 (P1)
- TC04 (P1)
- TC06 (P1)
- TC08 (P1)
- TC09 (P1)
- TC12 (P1)
- TC13 (P1)
- TC14 (P1)
- TC15 (P2)
- TC17 (P1)
- TC18 (P3)
- TC19 (P1)
- TC20 (P1)
- TC21 (P2)
- TC23 (P1)
- TC24 (P1)
- TC25 (P1)
- TC26 (P2)
- TC27 (P2)
- TC28 (P1)
- TC29 (P1)
- TC31 (P3)
- TC32 (P1)
- TC33 (P1)
- TC35 (P2)
- TC36 (P2)

## Inconclusive cases
None.
