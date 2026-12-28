# AwayDay | Offline travel planning and itinerary optimisation

A browser-based trip planner for football supporters, city breaks and personal events in eight UK and Irish cities. Compare routes, plan visits around fixed start times, estimate expenses and export a printable itinerary. The application runs without network services, credentials, a package manager or a Python server.

**Run** — Open `index.html` in a recent desktop browser. Select **Preview a sample trip** or complete the questionnaire. The sample uses a Dubai departure and a neutral fan profile. No purchases or reservations are made.

**Publish** — See [GitHub Pages steps](docs/DEPLOY.md). For the live site, the only required file is `index.html`.

**Review** — [Test report](docs/TESTS.md) · [Architecture and limits](docs/DESIGN.md) · [Example PDF](docs/sample-itinerary.pdf)

## Suggested 90-second walkthrough

1. Choose interests and set the party size to three. Launch the sample. Point out the cost per person and the projected group total.
2. Switch between the three strategies. Compare match count, travel time and baseline cost. Explain the difference between a feasible plan and a confirmed booking.
3. In Explore select another visit. Open Day by day to demonstrate automatic ordering, arrival buffers and conflict warnings. Move the proposed kickoff or change a museum's hours.
4. In Budget edit a ticket amount. In Split costs add a shared taxi and review who owes whom.
5. In City map inspect a day's route. Export PDF and open Methodology to explain the design trade-offs.

## Making changes in VS Code

Edit the files in `src`. Then use the integrated terminal in the extracted folder.

```powershell
py -3 build.py
```

On macOS or Linux run `python3 build.py`. Python 3.10 or newer and the standard library suffice. Rebuilding overwrites the generated `index.html`. Reload it and repeat the tests before publishing. The source version and the deployed HTML use the same logic. Editing the bundled HTML directly is possible but a future build will overwrite those edits.

## What is included

| Path | Purpose |
|---|---|
| index.html | Standalone deployable application |
| src/page.html, base.css, design.css | Page structure and responsive styling |
| src/setup.js, start.js | Inputs, validation, initialisation and browser storage |
| src/optimizer.js | Fixture selection, pricing and filtering |
| src/schedule.js | Time windows, movement estimates and daily search |
| src/trips.js | Recommendations, relocation, storage, map, split expenses and calendar |
| src/views.js, dashboard.js | Itinerary, dashboard, explanations and cost editor |
| src/report.js | Local PDF generation |
| src/data.js | Static fixtures, venue travel table and embedded photo data |
| assets, vendor | Open Sans, Leaflet and jsPDF with licences |
| tests | Browser checks and recorded outcomes |

## Privacy

Saving is explicit. Trips stay in local browser storage, including names, plans, hotel details and payment entries. Anyone using that browser profile may see them. They are not encrypted or synchronised. A different browser, file location or site origin may have separate storage. Clearing site data removes local saves. Download the PDF or CSV for a readable record. These exports are not importable backups. External guide, map and calendar links open only when selected and may transmit the location or event details in their URLs.

Keep old environment files, keys, personal travel plans and private documents out of a public repository. The included sample is fictional.
