# Design review

## Why there is no backend

The only shared input is a static data set. All calculations, edits and exports run on the device. A server would be needed for shared accounts, collaborative trip editing, a booking integration or secure remote storage. GitHub Pages serves static files and cannot run app.py. This edition removes that dependency, along with external searches and remote tile requests.

## Decision model

Fixture nodes are chronological. Feasible transitions move forward at least one calendar day. A start must leave enough time to reach the stadium. Transitions also check estimated intercity travel, the local leg and the entry margin. For each start, candidate histories are grouped by endpoint and outstanding requirements. If two histories have the same continuation options, one that costs no more and scores at least as highly dominates the other. A predecessor chain reconstructs the chosen path. This is a resource-constrained path problem. The number of retained labels can grow substantially for larger data sets.

The three objectives use different rewards and travel penalties. Their comparison uses modelled baseline costs. The graph search does not optimise post-selection price overrides. Those affect the trip ledger, dashboard and exports. Auto-selected visits may be removed when a route change leaves insufficient room. User-selected visits may exceed budget and are flagged.

Each day has at most three bundled attractions and one fixed event. The scheduler searches orders before and after the fixed event. It maximises visits, then minimises local travel, then favours an earlier finish. Opening hours, last entry, travel buffer, venue exit, overnight spillover and return to base affect feasibility. Automatic placement across days is heuristic. Unscheduled visits remain budgeted until removed. A fixed event that cannot be reached is explicitly flagged.

Transfers use precomputed venue distances, approximate speed assumptions and fixed overheads. The city map shows pins, distance rings and straight connectors. It is not a street map. Airport codes are checked for format only. The default flight allowance is editable and independent of the departure airport. Custom events have a fixed transfer assumption rather than venue coordinates. Attraction hours, currency rates, probabilities and prices are sample inputs. The neutral-only list is a static snapshot. Update team slots, dates, kickoffs and assumptions before using real draw information.

## Failure modes addressed

| Risk | Handling | Remaining limitation |
|---|---|---|
| Missing API credentials or internet | Local scripts, photos, font, PDF engine, rates, geometry and costs. Browser policy blocks connection requests. | Optional external links need internet. |
| Budget-feasible route arrives too late | Exclude unreachable starts and transitions. Show conflicts for later edits. | Connections are estimates. |
| Events extending after midnight | Carry over the latest finishing minute to the next day. | No minimum sleep interval is assumed. |
| Input causing broken results | Validate dates, budgets and airport code structure. Show empty states. | Codes are not verified against an airport registry. |
| Stale edits | Apply settings on change. Show pending field status. Separate overrides from estimates. | A route change may leave a manual override unmatched. |
| Duplicate costs and expense rounding | Track the planning budget separately from actual payments. Split integer hundredths and distribute remainders. | The ledger assumes two decimal places for all currencies. |
| Unsafe labels or spreadsheet formulas | Escape user-supplied labels. Prefix formula-like CSV fields. | This is not an independent security audit. |
| Corrupt or unavailable storage | Handle unavailable storage and malformed records. | No account recovery or cloud backup. |
| Repeated images | Reuse local object URLs for attraction cards. | The complete single-file build includes all assets at first load. |

## Data and acknowledgements

- [UEFA EURO 2028 fixtures by venue](https://www.uefa.com/euro2028/news/029f-1f316a6367f1-98285072ea82-1000--euro-2028-fixtures-by-venue-which-games-take-place-where/). The schedule table is a snapshot from the supplied project.
- Wikimedia Commons photographs are individually credited with source and licence links in Methodology and Explore. Images have been resized. The header uses a cropped display of Tower Bridge at Dawn by Fuzzypiggy, CC BY-SA 3.0.
- Leaflet 1.9.4, BSD 2-Clause. jsPDF 4.2.1, MIT. Open Sans Regular, digitised data copyright 2010–2011 Google Corporation, Apache 2.0. See vendor for licences. Bundled dependencies are local copies.
