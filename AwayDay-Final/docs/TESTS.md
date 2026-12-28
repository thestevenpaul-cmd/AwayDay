# Release checks

Tested with headless Chromium 158 on Linux. The Playwright suite ran twice, first from a local file and then from a local HTTP server under /awayday/. The HTTP test reproduces the project subdirectory used by GitHub Pages. No GitHub deployment was made.

## Results

Both runs passed the checks below. Raw outcomes are in tests/file-run.txt and tests/static-run.txt.

- Departure validation, neutral setup, initial budget and feasible arrival checks.
- All 13 EURO views at 375, 768 and 1366 CSS pixels. No horizontal overflow of the page. Tabs can scroll inside their own navigation area.
- Three-person split, edited prices, simulated ticket ballot and local question helper.
- PDF signature, end marker and file size. CSV contents, calendar event count, UK summer and winter offsets. The sample PDF was inspected separately.
- Saved trip recovery after reload, skip and undo, and 31-day route searches.
- Cross-check of the match-count objective against enumeration of 511 nonempty subsets of nine fixtures. This uses the same feasibility and cost functions, so it tests search correctness on that instance, not the accuracy of price or timing data.
- All 51 fixture days with three kickoff inputs, keeping the final locked at 17:00. Checked event overlaps and opening hours for selected visits.
- Closed Sunday attraction moved to Monday, escaped hotel name, return to base, late custom event and CSV formula protection.
- Zero unexpected network requests and no browser errors during either run. External links were intentionally not followed.

## Reproduce

Only the development tests need Playwright. Running the website requires no setup.

```powershell
py -3 -m pip install playwright
py -3 -m playwright install chromium
py -3 build.py
py -3 tests/browser.py
```

To run against a static server, launch `py -3 -m http.server 8000 --bind 127.0.0.1` in one terminal. In a second PowerShell window set `$env:TEST_URL = "http://127.0.0.1:8000/"` and run the test again. CHROME_PATH may specify an existing compatible Chromium executable.

## Coverage limits

These are targeted regression tests. They do not prove correctness for every combination, validate prices or future opening hours, or establish browser support on Safari, Firefox or physical phones. Check keyboard and screen-reader usability, long labels and non-Latin text before broad deployment. The PDF uses a bundled font with limited script coverage. Daylight-saving transition hours and actual transport disruptions may need manual checks.
