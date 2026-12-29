# Project history

**Project lead** · [Steven Paul Kavalippadan](https://github.com/thestevenpaul-cmd)  
**Public release package** · 1.0 · December 2026

This is a retrospective development summary. The first public Git commit will reflect the actual upload date.

| Stage | Work and design decisions |
|---|---|
| Road to Wembley | The starting project used Python, Streamlit and Folium to compare match routes against budget and day limits. |
| Route comparison | Separate scoring functions made the trade-off between match count, later stages and transfer time explicit. |
| AwayDay | Country and currency selection, custom events and city breaks broadened the planner beyond football. |
| Scheduling | Attraction windows, travel estimates, entry buffers and visit lengths turned fixture lists into timed schedules. |
| Personalisation | Interests, group size, pace, hotel bases, saved trips and shared payments became part of the planning workflow. |
| Offline release | Removing provider dependencies allowed static deployment. The release includes PDF, CSV and calendar exports, a methodology view and regression tests. |
| Portfolio edition | Added author identification, links, release documentation, ownership notices and export credits. |

Steven Paul Kavalippadan supplied the starting project, set the scope, chose the features and directed revisions. AI assistance was used for design, code, documentation and regression testing. The [test report](TESTS.md) explains the checks performed and their limitations.
