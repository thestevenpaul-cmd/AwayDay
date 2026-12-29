# AwayDay 2.1.1

**[Open the live demo](https://thestevenpaul-cmd.github.io/AwayDay/)** · [Benchmark](docs/BENCHMARK.md) · [Version history](docs/HISTORY.md) · [VS Code update guide](docs/DEPLOY.md)

**Intelligent travel planning and itinerary optimisation**  
[Steven Paul Kavalippadan](https://github.com/thestevenpaul-cmd) · Mechatronics Engineering, Manipal Institute of Technology · [LinkedIn](https://www.linkedin.com/in/thestevenpaul/)

What can a football supporter fit into a week abroad without missing kick-off or going over budget? AwayDay compares match routes and builds daily schedules around travel time, opening hours and fixed events. It also supports city breaks and custom events.

[Sample itinerary](docs/sample-itinerary.pdf) · [Engineering decisions](docs/DESIGN.md) · [Tests](docs/TESTS.md) · [Project history](docs/HISTORY.md)

![AwayDay trip dashboard showing route, budget and match strategies](docs/summary.jpg)

## What changed in 2.1.1

Automatic sightseeing no longer changes hotel selection on recalculation. Plan cards show the number of hotel changes explicitly.

## What changed in 2.1

The sample now selects **Fewer moves**. It visits London, Birmingham and Cardiff with two hotel changes over 13 nights. Select **Most matches** to attend one more fixture at the cost of five extra hotel changes. The sample has one guest. Set **Number of guests** at setup or in trip settings and select room capacity to split accommodation costs.

## Architecture

```mermaid
flowchart TD
  A[Fixtures and trip settings] --> B[Fixture and hotel graph]
  B --> C[Route scoring and pruning]
  C --> D[Compare stays]
  D --> E[Daily schedule]
  D --> F[Cost ledger]
  E --> G[Dashboard and exports]
  F --> G
```

## Using the planner

Choose a hotel preference and open the sample. Expand **Compare stays** to compare costs and hotel changes for the same matches. Under trip settings, adjust nightly room rates, room sharing, one-way rail limit, overnight rest or a city lock. Use **More** for Explore, Hotels, Calendar, Methodology and sharing. Rail schedules and airport links are illustrative estimates.

## At a glance

| Coverage | Implementation |
|---|---|
| 51 fixtures · 9 stadiums · 8 cities | Static EURO 2028 planning data |
| Four route strategies | Dynamic programming and Pareto pruning |
| 24 attractions | Time-window scheduling and distance estimates |
| Local-first workflow | Browser storage, PDF, CSV and calendar export |
| Testing | Python and Playwright browser regression checks |

All prices, travel durations and unconfirmed match times are estimates. No credentials or live services are required.

## Quick start

**Run** · Open `index.html` in a recent desktop browser. Select **Preview a sample trip** or complete the questionnaire. The sample uses a Dubai departure and a neutral fan profile. No purchases or reservations are made.

**Publish** · See [GitHub Pages steps](docs/DEPLOY.md). For the live site, the only required file is `index.html`.

**Review** · [Test report](docs/TESTS.md) · [Architecture and limits](docs/DESIGN.md) · [Example PDF](docs/sample-itinerary.pdf)

## Suggested 90-second walkthrough

1. Choose interests and set the party size to three. Launch the sample. Point out the cost per person and the projected group total.
2. Switch between the four strategies. Compare match count, travel time and baseline cost. Explain the difference between a feasible plan and a confirmed booking.
3. In More > Explore select another visit. Open Day by day to demonstrate automatic ordering, arrival buffers and conflict warnings. Move the proposed kickoff or change a museum's hours.
4. In Budget edit a ticket amount. In Split costs add a shared taxi and review who owes whom.
5. In Map inspect a day's route. Export PDF and open Methodology to explain the design trade-offs.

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
| src/lodging.js | Hotel alternatives, transfers, base constraints and room sharing |
| src/report.js | Local PDF generation |
| src/data.js | Static fixtures, venue travel table and embedded photo data |
| assets, vendor | Open Sans, Leaflet and jsPDF with licences |
| tests | Automated browser checks |

## Known limitations

Prices, train departures, local travel and attraction hours are estimates. The hotel preference is soft. A short stay can survive when other routes conflict with the budget or fixtures. The final accommodation pass can change the winning route's hotel choices. Subsequent sightseeing and price edits do not globally reoptimise match selection. The sample demonstrates a trade-off for one scenario. See [algorithm and complexity](docs/DESIGN.md).

## Privacy

Saving is explicit. Trips stay in local browser storage, including names, plans, hotel details and payment entries. Anyone using that browser profile may see them. They are not encrypted or synchronised. A different browser, file location or site origin may have separate storage. Clearing site data removes local saves. Download the PDF or CSV for a readable record. These exports are not importable backups. External guide, map and calendar links open only when selected and may transmit the location or event details in their URLs.

Keep old environment files, keys, personal travel plans and private documents out of a public repository. The included sample is fictional.

## About the developer

I’m Steven Paul Kavalippadan, a Mechatronics Engineering student at Manipal Institute of Technology. I chose travel planning as a practical way to explore constrained optimisation. The most interesting design problem was deciding when an affordable route would still get a supporter to the stadium too late.

I directed the project and used AI assistance for development, testing and documentation. See the [development history](docs/HISTORY.md) for the stages and decisions.

## Rights and acknowledgements

© 2026 Steven Paul Kavalippadan. All rights reserved in original contributions. See the [rights notice](NOTICE.md) and [individual photo credits](docs/PHOTOS.md). Third-party libraries, fonts and photos retain their own licences.
