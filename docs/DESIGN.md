# Design review

## Why there is no backend

The only shared input is a static data set. All calculations, edits and exports run on the device. A server would be needed for shared accounts, collaborative trip editing, a booking integration or secure remote storage. GitHub Pages serves static files and cannot run app.py. This edition removes that dependency, along with external searches and remote tile requests.

## 2.1 scoring and complexity

Each candidate state now carries nights already completed at the current base (capped at three), the previous distinct hotel city and whether that stay lasted one night. A move costs 14 preference points. Each night below the preferred length costs 8. Consecutive one-night stops add 6 and A to B to A adds 8. The final stay also counts on multi-match trips. Balanced prefers two nights. Comfort prefers three and scales penalties by 1.5. Budget disables these points.

Fewer moves awards 100 per match and deducts two per transfer hour. Most matches, Big stages and Less travel scale the stay penalty by 0.35, 0.06 and 0.025 respectively. The score includes the estimated final airport transfer. These points never enter the spending ledger.

For each possible start, paths reaching the same node with identical outstanding requirements and recent stay state are pruned by cost and score. A second bound across hotel histories uses 36 units of possible future advantage, covering two missing nights, a reversal and two single-night pair penalties. After another relocation any earlier history no longer affects scoring.

Let V count fixture and base nodes, E feasible edges, and L the maximum number of retained labels per node per start across all states. Graph generation checks O(V²) pairs. Per start the search generates at most O(E L + V) candidates. Sorting and comparing them gives an upper bound of O(V (E L + V) log(2 + E L + V)) time for all starts and O(E L + V + E) space. L can grow exponentially. For a fixed fixture sequence of m stops and b eligible bases each, the separate accommodation comparison can enumerate up to b^m assignments, particularly with manual price overrides. Local ordering searches at most three attractions and one event per day. The final itinerary is a staged heuristic with no global optimum guarantee across all objectives.

## Accommodation model introduced in 2.0

Each candidate pairs one fixture with one overnight base. The transition charges the preceding rest nights, any relocation, both commuter legs and the new night. Arrival checks reserve time for luggage and stadium entry. Return checks include the default 20-minute exit, local transport and a 15-minute connection before an estimated 23:00 departure cutoff. Manchester to Liverpool uses a 55-minute rail scenario each way. The other routes retain the table estimates. No real timetable is available.

The match objective runs first with feasible beds included. A second pass compares the same fixtures with alternative stays, so final hours can differ from the first pass. Balanced weights a move at GBP 25 and an hour at GBP 5, with an extra spend cap of the larger of GBP 15 or 5% of baseline rooms and intercity fares. The actual trip budget still applies. The daily allowance includes airport access. We compare estimated times to the final base city's airport without modelling flight schedules. The city lock covers all nights. The hotel address and stored visits are local to each city. Use nightly room rates for search and Budget for line edits.

## Decision model

Fixture nodes are chronological. Feasible transitions move forward at least one calendar day. A start must leave enough time to reach the stadium. Transitions also check estimated intercity travel, the local leg and the entry margin. For each start, candidate histories are grouped by endpoint and outstanding requirements. If two histories have the same continuation options, one that costs no more and scores at least as highly dominates the other. A predecessor chain reconstructs the chosen path. This is a resource-constrained path problem. The number of retained labels can grow substantially for larger data sets.

The four objectives use different rewards and travel penalties. Their comparison uses modelled baseline costs. The graph search does not optimise post-selection price overrides. Those affect the trip ledger, dashboard and exports. Auto-selected visits may be removed when a route change leaves insufficient room. EURO trips reject new over-budget visits or edits. If earlier manual choices no longer fit, raise the cap or clear the extras. Custom stops remain user-directed.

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
