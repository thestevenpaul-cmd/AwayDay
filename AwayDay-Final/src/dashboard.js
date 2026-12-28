const labels = {
  Overview: 'Summary',
  Itinerary: 'Day by day',
  Group: 'Split costs',
  Companion: 'Trip help',
  Method: 'Methodology',
  Prices: 'Budget',
  Map: 'City map',
}
const categories = {
  flight: 'Flights',
  rail: 'Rail',
  hotel: 'Accommodation',
  ticket: 'Tickets',
  local: 'Local transfers',
  extra: 'Other costs',
  daily: 'Food & daily travel',
  sightseeing: 'Sightseeing',
}
const palette = [
  '#13655b',
  '#d67949',
  '#6284b6',
  '#ba922f',
  '#795486',
  '#98ac54',
  '#6d8186',
  '#294b6e',
]
const photoIndex = (t) => towns.indexOf(t) * 3
const totalByCategory = () => {
  const amounts = {}
  for (const r of items) amounts[r.kind] = (amounts[r.kind] || 0) + r.cost
  return Object.entries(amounts).sort((a, b) => b[1] - a[1])
}
function dashboardShell(path, tabs) {
  const first = path[0],
    last = path[path.length - 1],
    cost = total(items),
    remain = num('limit') / fx - cost
  const caption =
    profile.mode === 'city'
      ? 'City break'
      : profile.mode === 'event'
        ? 'Event trip'
        : 'EURO 2028'
  return `<section class="banner">
 <div><small>${caption} &nbsp; / &nbsp; ${style.party} traveller${style.party === 1 ? '' : 's'}</small>
 <h2>${city(first.c)}${city(first.c) !== city(last.c) ? ' to ' + city(last.c) : cityList().length > 1 ? ' round trip' : ''}</h2>
 <span>${pretty(first.day)} – ${pretty(plus(last.day, last.n))} · ${path.reduce((n, g) => n + g.n, 0)} nights</span></div>
 <div class="amount"><small>Estimate per person</small><strong>${money(cost)}</strong>
 <span class="${remain < -0.001 ? 'warningText' : ''}">${money(Math.abs(remain))} ${remain < -0.001 ? 'over budget' : 'left'}</span></div></section>
 <div class="flex tools"><div><button class="dark" id="download" onclick="downloadPDF()">↓ &nbsp; PDF itinerary</button> <button onclick="saveTrip()">Save trip</button></div><span class="muted" id="saveNote" role="status">${esc(saveName || 'Saved trips stay in this browser')}</span></div>
 <div id="pending" hidden role="status" class="warn">Settings changed. <button onclick="update()">Apply changes</button></div>
 ${moves.length ? '<div class="warn">' + moves.map(esc).join('<br>') + ' <button onclick="moves=[];render()">Dismiss</button></div>' : ''}
 <nav id="tabs" aria-label="Trip views">${tabs.map((k) => `<button class="${k === tab ? 'active' : ''}" aria-pressed="${k === tab}" onclick="switchTab('${k}')">${labels[k] || k}</button>`).join('')}</nav>
 <div id="body"></div>
 <div class="flex shelf"><button onclick="exportTrip()">Export CSV</button><button onclick="switchTab('Calendar')">Calendar export</button><button onclick="switchTab('Itinerary');window.print()">Print schedule</button></div>
 <footer class="muted">Planning estimates · 1 GBP = ${fx} ${currency} · ${esc($('fxnote').textContent)}<br>Review prices, timings and travel arrangements before booking.</footer>`
}
function jumpToDay(i) {
  switchTab('Itinerary')
  const d = allDays(current)[i]
  $('agenda' + d.key).scrollIntoView({ block: 'start' })
}
function overview(path) {
  const days = allDays(path),
    count = days.reduce((a, d) => a + d.used.length, 0),
    problems = days.filter((d) => d.problems.length)
  const time = path.reduce(
    (v, g, i) => v + (i ? move(path[i - 1].c, g.c)[0] : 0),
    0,
  )
  const stats = [
    ['Host cities', cityList().length],
    ['Visits scheduled', count],
    [
      customMode() ? 'Days away' : 'Matches',
      customMode() ? days.length : path.length,
    ],
    ['Transfers', time.toFixed(1) + ' h'],
  ]
  const parts = totalByCategory(),
    cost = total(items)
  const spent = Math.round((100 * cost * fx) / num('limit'))
  const stops = path.reduce((a, g) => {
    const t = city(g.c),
      prev = a[a.length - 1]
    if (prev && prev.t === t) prev.n += g.n
    else a.push({ t, day: g.day, n: g.n })
    return a
  }, [])
  $('body').innerHTML = `
 <div class="stats">${stats.map(([n, v]) => `<div><small>${n}</small><strong>${v}</strong></div>`).join('')}</div>
 ${problems.length ? `<div class="warn"><b>${problems.length} day(s) need attention.</b> ${esc(problems[0].problems[0])} <button onclick="jumpToDay(${days.indexOf(problems[0])})">Review day</button></div>` : ''}
 ${
   !customMode()
     ? `<h3>Compare match plans</h3><div class="cards">${Object.entries(plans)
         .map(
           ([k, p]) =>
             `<button class="card ${k === goal ? 'active' : ''}" aria-pressed="${k === goal}" onclick="selectGoal('${k}')">${goals[k]}<strong>${p.length} matches</strong>${money(baseline(p))} base</button>`,
         )
         .join(
           '',
         )}</div><p class="muted">Base costs exclude attractions and individual price edits. Your trip total above includes both. <a href="#tabs" onclick="switchTab('Method')">How it works</a></p>`
     : ''
 }
 <div class="overview">
 <div class="box"><div class="flex"><h3>Your route</h3><button onclick="switchTab('Route')">Route →</button></div>
 ${stops.map((s, i) => `<button class="stop" onclick="jumpToDay(${diff(days[0].day, s.day)})"><img alt="" src="${imageSource(photoIndex(s.t))}"><span><b>${s.t}</b><br><span class="muted">${pretty(s.day)} · ${s.n} night${s.n === 1 ? '' : 's'}</span></span><span>→</span></button>`).join('')}
 </div><div><div class="box"><h3>Budget per traveller</h3><strong>${money(cost)}</strong>
 <div class="strip">${parts.map(([k, n], i) => `<i style="width:${(100 * n) / (cost || 1)}%;background:${palette[i]}"></i>`).join('')}</div>
 ${parts.map(([k, n], i) => `<div class="flex priceRow"><span><i style="background:${palette[i]}"></i>${categories[k]}</span><b>${money(n)}</b></div>`).join('')}
 <p class="muted">${spent}% of ${money(num('limit') / fx)} · Group total ${money(groupCost())}</p>
 <button class="full" onclick="switchTab('Prices')">Edit costs</button></div>
 <div class="box"><h3>Travel profile</h3><p>${['', 'Relaxed', 'Balanced', 'Packed'][style.speed]} · ${style.food} · ${style.meal}</p>${style.interests.map((i) => `<span class="tag">${topics[i]}</span> `).join('')}<p class="muted profileNote">Departure · ${profile.airport} · ${profile.country}</p></div></div></div>
 <button class="full dark" onclick="switchTab('Itinerary')">See your day-by-day plan →</button>`
}
function baseline(p) {
  return build(p)
    .filter((x) => x.kind !== 'sightseeing')
    .reduce((a, x) => a + x.base, 0)
}
function method() {
  const example = current[0],
    next = current[1]
  $('body').innerHTML =
    `<article class="method"><small>01 / Choosing fixtures</small><h2>How routes are compared</h2>
 <p>Each fixture is a point in a time-ordered graph. An edge connects two fixtures on different days. The planner checks every possible starting fixture within your filters and keeps a set of alternative paths at each endpoint.</p>
 <div class="formula">New cost = earlier cost + extra nights + daily spending + transfer + ticket</div>
 <p>The start includes both flight allowances and fixed costs. A rest night uses the previous city's rate. Every fixture includes a night at its destination. One match per day is allowed. The trip must fit the day limit, baseline budget and any required knockout match.</p>
 <p>For paths with the same start, endpoint and requirement state, a path with a lower or equal cost and a higher or equal score can replace the other. This is Pareto pruning in a dynamic programme. Equal scores favour the cheaper path.</p>
 <div class="formula">Score = sum of fixture points − travel hours × penalty</div>
 <p>Most matches gives 1,000 points per match and deducts one per hour. Big stages gives 3, 5, 7, 9 and 12 points from groups through the final, with a 0.2 hourly penalty. Less travel gives 1 point per game and subtracts 0.45 per hour.</p>
 <p>For this route, the baseline is <b>${money(baseline(current))}</b>. Sightseeing and price overrides bring it to <b>${money(total(items))}</b>. Changes to individual prices do not rerun the optimiser. City breaks and custom events follow your own stop order.</p></article>
 <article class="method"><small>02 / Movement</small><h2>Distance and time</h2>
 <p>Between venues, the app uses precomputed great-circle distances, a 1.25 detour factor, 80 km/h and 30 minutes of overhead. Dublin connections use 4.5 hours. Local legs use a flat-earth approximation for short distances.</p>
 <div class="formula">Local km ≈ 1.3 × √[(111 Δlat)² + (111 cos(latitude) Δlon)²]</div>
 <p>Up to 1.7 km, allow 14 minutes per km plus 4 minutes. For longer trips, allow 3.5 minutes per km plus 16 minutes. The pace multiplier is applied before rounding up to five minutes. These are planning assumptions, not street directions.</p>
 ${next ? `<p class="tag">${example.c} → ${next.c} · ${move(example.c, next.c)[0]} estimated hours</p>` : ''}</article>
 <article class="method"><small>03 / Scheduling</small><h2>How a day fits together</h2>
 <p>Interest matches rank the three attractions in each city. The planner adds a visit if it fits the baseline schedule and available budget. It tries different orders around fixed events and checks opening windows, last entry, visit length, travel and stadium access.</p>
 <p>It prioritises the number of completed visits, then shorter local travel. A closed or missed stop can move to a different day in the same city. This is a local scheduling heuristic. It does not guarantee the best possible multi-day sightseeing plan.</p>
 <p>Ticket simulations assume independent draws. The chance of at least one win is 1 − Π(1 − pᵢ). The probabilities and rates are illustrative. Meals, holiday hours, time at airports and arrival feasibility need your review.</p>
 <p>Fixtures use the project’s static EURO 2028 schedule. The final is set to 17:00. Other games use editable scenarios. No live tickets, prices or timetables are retrieved.</p></article>
 <details><summary>Sources and photo credits</summary><p>Coordinates and photos are bundled with this file. Photos are resized. Licences apply individually.</p>${photos.map((x, i) => `<p><a href="${x.url}" target="_blank" rel="noopener">${places[towns[Math.floor(i / 3)]][(i % 3) + 2]}</a> · ${esc(x.by)} · ${x.lic}</p>`).join('')}</details>`
}
