# Release checks

Test environment: headless Chromium 133 on Linux, file and local HTTP. GitHub Pages was not modified. The stay tests use synthetic fixtures with known timings alongside the bundled real city data. The compatibility test uses a snapshot stripped of the new fields.

## Results

The portfolio edition also checks author visibility, the developer dialog, GitHub and LinkedIn URLs, and attribution in CSV and calendar files. PDF metadata and page footers were checked separately.

Both runs passed the checks below. [Check the latest CI runs](https://github.com/thestevenpaul-cmd/AwayDay/actions). The guest suite also checks stable routes after recalculation, changes in headcount and a switch between goals.

- Departure validation, neutral setup, initial budget and feasible arrival checks.
- All 13 EURO views at 375, 768 and 1366 CSS pixels. No horizontal overflow of the page. Four primary views plus More.
- Three-person split, edited prices, simulated ticket ballot and local question helper.
- PDF signature, end marker and file size. CSV contents, calendar event count, UK summer and winter offsets. The sample PDF was inspected separately.
- Saved trip recovery after reload, skip and undo, and 31-day route searches.
- Nine-fixture exhaustive search with eligible bases and independent hotel scoring on a small instance.
- All 51 fixture days with three kickoff inputs, keeping the final locked at 17:00. Checked event overlaps and opening hours for selected visits.
- Closed Sunday attraction moved to Monday, escaped hotel name, return to base, late custom event and CSV formula protection.
- Zero unexpected network requests and no browser errors during either run. External links were intentionally not followed.

The commute tests check return fares, one stay, lock, rest, cutoff, knockout duration, shared rooms, an extra affordable match, distant cities and downloaded file contents. Install pdftotext for the PDF content assertions. The compatibility script regenerates sample screenshots and a sample PDF.

## Reproduce

Only the development tests need Playwright. Running the website requires no setup.

```powershell
py -3 -m pip install playwright
py -3 -m playwright install chromium
py -3 build.py
py -3 tests/browser.py
py -3 tests/stays.py
py -3 tests/guests.py
py -3 tests/compatibility.py
py -3 tests/benchmark.py
```

To run against a static server, launch `py -3 -m http.server 8000 --bind 127.0.0.1` in one terminal. In a second PowerShell window set `$env:TEST_URL = "http://127.0.0.1:8000/"` and run the test again. CHROME_PATH may specify an existing compatible Chromium executable.

## Coverage limits

These are targeted regression tests. They do not prove correctness for every combination, validate prices or future opening hours, or establish browser support on Safari, Firefox or physical phones. Check keyboard and screen-reader usability, long labels and non-Latin text before broad deployment. The PDF uses a bundled font with limited script coverage. Daylight-saving transition hours and actual transport disruptions may need manual checks.

The guest suite checks five guests sharing two to a room, editing the headcount, saved plans, invalid counts and payer protection. The workflow runs on pushes, pull requests and manual dispatch. Hosted execution requires pushing the workflow.
