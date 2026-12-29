# Case study · How much travel is one extra match worth?

The bundled Dubai sample uses one guest, one person per room, a neutral fan, an AED 12,000 cap, 4.8 AED per GBP, a 20-day window, at least one knockout, default interests and automatic visits. Both releases use local assumptions. Transfer time includes the last airport link.

| Metric | 2.0 sample | 2.1 Most matches | 2.1 sample, Fewer moves |
|---|---:|---:|---:|
| Fixtures | 10 | 10 | 9 |
| Nights | 14 | 14 | 13 |
| Hotel changes | 7 | 7 | 2 |
| One-night stays | 6 | 6 | 1 |
| Transfers | 21 h 35 min | 21 h 35 min | 6 h 35 min |
| Sightseeing visits | 7 | 7 | 4 |
| Baseline GBP | 2,487.08 | 2,487.08 | 2,393.66 |
| Total AED including visits | 11,937.98 | 11,937.98 | 11,698.37 |

The original hotel sequence was Manchester, Newcastle, Manchester, Liverpool, Birmingham, Manchester, Birmingham, Cardiff. The new sample spends eight nights in London, one in Birmingham and four in Cardiff. Six fixtures are in London across two stadiums. It trades one match, one night and three visits for five fewer changes and 15 fewer transfer hours. AED 239.61 is the estimated difference for two different trips. It cannot be attributed to hotel optimisation alone.

The same-goal control is unchanged. This is one planning case, not evidence of improved results on every input.

## Reproduce

Run `python tests/benchmark.py index.html` with Playwright Chromium installed. Pass the previous standalone HTML as another argument for comparison. Set OBJECTIVE=count for the Most matches control. Raw results include fixture dates and hotel stays in [before.json](before.json), [most.json](most.json) and [after.json](after.json).
