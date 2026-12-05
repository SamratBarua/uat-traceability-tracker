# UAT Traceability Tracker

A lightweight, browser-based **requirements traceability matrix (RTM)** and **UAT test tracker**. Link every test case to a requirement, record results as testers work, and see at a glance whether a release is ready to go live.

No install, no server, no sign-up: open `index.html` and start tracking.

> Ships with a fictional sample project ("BookNook Library App") so you can explore right away. Nothing here comes from a real client or employer.

## Why I built it

On UAT cycles the same questions come up every day: *Which requirements have no tests yet? What is failing? Are we ready for go-live?* Spreadsheets answer them, but only after manual counting. This tool answers them live, using rules a UAT lead can explain in one sentence.

## Features

- **Traceability matrix**: each requirement with its linked tests, color-coded by result
- **Requirement state** derived from its tests: Not Covered, In Progress, Blocked, Failing, Verified
- **Summary metrics**: requirement coverage, execution rate, pass rate
- **Go-live readiness check** with plain-English reasons (every High requirement Verified, nothing Failing)
- Add requirements and test cases; update status and notes inline; filter by status
- **Export the matrix to CSV** for status meetings or sign-off packets
- Data stays in your browser (localStorage)

## Quick start

```bash
git clone <this repo>
cd uat-traceability-tracker
open index.html        # or double-click it; any modern browser works
```

Run the logic tests (Node 18+):

```bash
npm test
```

## How the rules work

| Requirement state | Rule |
| --- | --- |
| Not Covered | No test cases linked |
| Failing | Any linked test failed |
| Blocked | Any linked test blocked, none failed |
| Verified | Every linked test passed |
| In Progress | Anything else (some tests not run yet) |

**Pass rate** counts only executed tests (Pass, Fail, Blocked), so unrun tests don't drag it down.
**Ready for go-live** means every High-priority requirement is Verified and no requirement is Failing.

## Project structure

```
index.html        page layout
app.js            UI: rendering, forms, localStorage
logic.js          pure business rules (shared by browser and tests)
sample-data.js    fictional sample project
styles.css        styling
tests/            Node test suite for logic.js
```

## Skills shown

Requirements traceability, UAT planning and reporting, defect triage rules, test metrics, vanilla JavaScript, unit testing.

## License

MIT
