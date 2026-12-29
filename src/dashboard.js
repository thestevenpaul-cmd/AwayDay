const labels = {
  Overview: 'Summary',
  Itinerary: 'Day by day',
  Group: 'Split costs',
  Companion: 'Trip help',
  Method: 'Methodology',
  Prices: 'Budget',
  Map: 'Map',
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
 <h2>${homeTown(first)}${homeTown(first) !== homeTown(last) ? ' to ' + homeTown(last) : cityList().length > 1 ? ' round trip' : ''}</h2>
 <span>${pretty(first.day)} – ${pretty(plus(last.day, last.n))} · ${path.reduce((n, g) => n + g.n, 0)} nights</span></div>
 <div class="amount"><small>Estimate per person</small><strong>${money(cost)}</strong>
 <span class="${remain < -0.001 ? 'warningText' : ''}">${money(Math.abs(remain))} ${remain < -0.001 ? 'over budget' : 'left'}</span></div></section>
 <div class="flex tools"><div><button class="dark" id="download" onclick="downloadPDF()">↓ &nbsp; PDF itinerary</button> <button onclick="saveTrip()">Save trip</button></div><span class="muted" id="saveNote" role="status">${esc(saveName || 'Saved trips stay in this browser')}</span></div>
 <div id="pending" hidden role="status" class="warn">Settings changed. <button onclick="update()">Apply changes</button></div>
 ${moves.length ? '<div class="warn">' + moves.map(esc).join('<br>') + ' <button onclick="moves=[];render()">Dismiss</button></div>' : ''}
 <nav id="tabs" aria-label="Trip views">${navigation(tabs)}</nav>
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
  const time = transfers(path) / 60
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
    const t = homeTown(g),
      prev = a[a.length - 1]
    if (prev && prev.t === t) prev.n += g.n
    else a.push({ t, day: g.day, n: g.n })
    return a
  }, [])
  $('body').innerHTML = `
 ${compareBeds(path)}
 <div class="stats">${stats.map(([n, v]) => `<div><small>${n}</small><strong>${v}</strong></div>`).join('')}</div>
 ${problems.length ? `<div class="warn"><b>${problems.length} day(s) need attention.</b> ${esc(problems[0].problems[0])} <button onclick="jumpToDay(${days.indexOf(problems[0])})">Review day</button></div>` : ''}
 ${
   !customMode()
     ? `<h3>Compare match plans</h3><div class="cards">${Object.entries(plans)
         .map(
           ([k, p]) =>
             `<button class="card ${k === goal ? 'active' : ''}" aria-pressed="${k === goal}" onclick="selectGoal('${k}')">${goals[k]}<strong>${p.length} matches</strong>${money(baseline(p))} base<br><span class="metric">${changes(p)} moves · ${(transfers(p) / 60).toFixed(1)} h</span></button>`,
         )
         .join(
           '',
         )}</div><p class="muted">Base costs exclude attractions and individual price edits. Your trip total above includes both. <a href="#tabs" onclick="switchTab('Method')">How it works</a></p>`
     : ''
 }
 <div class="overview">
 <div class="box"><div class="flex"><h3>Overnight stays</h3><button onclick="switchTab('Route')">Route →</button></div>
 ${stops.map((s, i) => `<button class="stop" onclick="jumpToDay(${diff(days[0].day, s.day)})"><img alt="" src="${imageSource(photoIndex(s.t))}"><span><b>${s.t}</b><br><span class="muted">${pretty(s.day)} · ${s.n} night${s.n === 1 ? '' : 's'}</span></span><span>→</span></button>`).join('')}
 </div><div><div class="box"><h3>Budget per traveller</h3><strong>${money(cost)}</strong>
 <div class="strip">${parts.map(([k, n], i) => `<i style="width:${(100 * n) / (cost || 1)}%;background:${palette[i]}"></i>`).join('')}</div>
 ${parts.map(([k, n], i) => `<div class="flex priceRow"><span><i style="background:${palette[i]}"></i>${categories[k]}</span><b>${money(n)}</b></div>`).join('')}
 <p class="muted">${spent}% of ${money(num('limit') / fx)} · Group total ${money(groupCost())} · ${roomText()}</p>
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
  $('body').innerHTML =
    `<article class="method"><small>01 / Choosing fixtures</small><h2>How routes are compared</h2>
 <p>Each fixture is a point in a time-ordered graph. An edge connects two fixtures on different days. The planner checks every possible starting fixture within your filters and keeps a set of alternative paths at each endpoint.</p>
 <div class="formula">New cost = earlier cost + extra nights + daily spending + transfer + ticket</div>
 <p>The start includes both flight allowances and fixed costs. A rest night uses the previous city's rate. Each fixture includes a night at a feasible hotel base. The search considers each eligible base as part of the fixture choice. One match per day is allowed. The trip must fit the day limit, baseline budget and any required knockout match.</p>
 <p>For paths with the same start, endpoint, recent hotel history and requirement state, a path with a lower or equal cost and a higher or equal score can replace the other. This is Pareto pruning in a dynamic programme. Equal scores favour the cheaper path.</p>
 <div class="formula">Score = sum of fixture points − travel hours × penalty − hotel disruption points</div>
 <p>Most matches gives 1,000 points per match and deducts one per hour. Big stages gives 3, 5, 7, 9 and 12 points from groups through the final, with a 0.2 hourly penalty. Less travel gives 1 point per game and subtracts 0.45 per hour.</p>
 <p>Fewer moves awards 100 points per game and deducts two per transfer hour. During match selection, Balanced prefers two nights and Fewest moves prefers three. Each hotel change costs 14 points, each night below target costs 8, consecutive single nights add 6 and returning to the immediately previous base adds 8. Fewest moves multiplies these by 1.5. Lowest cost disables the stay penalties. Most matches, Big stages and Less travel scale these weights by 0.35, 0.06 and 0.025. These are preferences, not charges. The last stay counts too on multi-match trips.</p>
 <p>The last airport link also counts toward the route score. For this route, the baseline is <b>${money(baseline(current))}</b>. Sightseeing and price overrides bring it to <b>${money(total(items))}</b>. Changes to individual prices do not rerun the optimiser. City breaks and custom events follow your own stop order.</p></article>
 <article class="method"><small>Hotels & rail</small><h2>How we compare stays</h2>
 <p>For EURO trips we search fixture and hotel combinations together. The fixture goal ranks first. For the chosen matches we compare available bases again. Rest nights stay at the previous base. A city lock applies to the whole trip. Hotel rates are per room, rounded up to whole rooms and divided across travellers. Rail is per person. Custom trips keep your own stops.</p>
 <p>Lowest cost prioritises spend. Balanced adds comparison weights of £25 per hotel change and £5 per transfer hour. Extra spend is capped at the larger of £15 or 5% of the cheapest plan’s room and intercity costs per person, always within budget. Fewest moves breaks ties by transfer time and price. Weights are never charged. Savings in hotel changes compare against sleeping in every match city.</p>
 <p>Manchester to Liverpool uses a 55-minute train estimate each way. The limit applies to train time. Allow 15 minutes to board, 20 minutes to leave the venue, local travel, then 15 minutes before the estimated last departure at 23:00. Knockout games default to 180 minutes. We assume storage at the hotel and allow 15 minutes for checkout and 25 for dropping bags. Check all services and luggage arrangements.</p>
 <p>Transfers include intercity travel, both commuter legs and the estimated checkout trip to the base city airport (35 to 65 minutes from the centre). Airport access costs are included in the daily allowance. No flight time is assumed. Confirm check-in times independently.</p></article>
 <article class="method"><small>02 / Movement</small><h2>Distance and time</h2>
 <p>Except for the Manchester / Liverpool estimate and same-city stops, between venues the app uses precomputed great-circle distances, a 1.25 detour factor, 80 km/h and 30 minutes of overhead. Dublin connections use 4.5 hours. Local legs use a flat-earth approximation for short distances.</p>
 <div class="formula">Local km ≈ 1.3 × √[(111 Δlat)² + (111 cos(latitude) Δlon)²]</div>
 <p>Up to 1.7 km, allow 14 minutes per km plus 4 minutes. For longer trips, allow 3.5 minutes per km plus 16 minutes. The pace multiplier is applied before rounding up to five minutes. These are planning assumptions, not street directions.</p>
 </article>
 <article class="method"><small>03 / Scheduling</small><h2>How a day fits together</h2>
 <p>Interest matches rank the three attractions in each city. The planner adds a visit if it fits the baseline schedule and available budget. It tries different orders around fixed events and checks opening windows, last entry, visit length, travel and stadium access.</p>
 <p>It prioritises the number of completed visits, then shorter local travel. A closed or missed stop can move to a different day in the same city. This is a local scheduling heuristic. It does not guarantee the best possible multi-day sightseeing plan.</p>
 <p>Ticket simulations assume independent draws. The chance of at least one win is 1 − Π(1 − pᵢ). The probabilities and rates are illustrative. Meals, holiday hours, time at airports and arrival feasibility need your review.</p>
 <p>Fixtures use the project’s static EURO 2028 schedule. The final is set to 17:00. Other games use editable scenarios. No live tickets, prices or timetables are retrieved.</p></article>
 <div class="box"><small>Project credits</small><h3>Steven Paul Kavalippadan</h3><button onclick="document.getElementById('creator').showModal()">Development history</button></div>
 <details><summary>Sources and photo credits</summary><p>Coordinates and photos are bundled with this file. Photos are resized. Licences apply individually.</p>${photos.map((x, i) => `<p><a href="${x.url}" target="_blank" rel="noopener">${places[towns[Math.floor(i / 3)]][(i % 3) + 2]}</a> · ${esc(x.by)} · ${x.lic}</p>`).join('')}</details>`
}

function navigation(tabs) {
  const top = ['Overview', 'Itinerary', 'Map', 'Prices']
  const button = (k) =>
    `<button class="${tab === k ? 'active' : ''}" aria-pressed="${tab === k}" onclick="switchTab('${k}')">${labels[k] || k}</button>`
  return (
    top.map(button).join('') +
    `<button aria-expanded="false" aria-controls="moreNav" class="${top.includes(tab) ? '' : 'active'}" onclick="const m=$('moreNav');m.hidden=!m.hidden;this.setAttribute('aria-expanded',!m.hidden)">More ▾</button><div id="moreNav" hidden>${tabs
      .filter((k) => !top.includes(k))
      .map(button)
      .join(
        '',
      )}<button onclick="sharePlan()">Share itinerary</button><button onclick="downloadPDF()">Export PDF</button><button onclick="openSaves()">Saved trips</button></div>`
  )
}

function sharePlan() {
  const lines = [
    'AwayDay · ' + money(total(items)) + ' per traveller · estimates',
  ]
  for (const d of allDays(current)) {
    lines.push(pretty(d.day) + ' · ' + d.town + ' · overnight in ' + d.home)
    for (const r of d.rows)
      if (
        r.visit ||
        r.label.startsWith('Train ·') ||
        r.label.startsWith('Return train') ||
        (d.event && r.a === d.kickoff)
      )
        lines.push(clock(r.a) + ' ' + r.label)
  }
  const text = lines.join('\n')
  $('quoteTitle').textContent = 'Share itinerary'
  $('quoteBody').innerHTML =
    '<p>Review and copy your trip summary. No hotel addresses or payment records are included.</p><textarea id="planText" readonly style="height:240px;width:100%"></textarea><button onclick="document.getElementById(&quot;planText&quot;).select()">Select text</button>'
  $('planText').value = text
  $('modal').showModal()
}

function openSaves() {
  $('quoteTitle').textContent = 'Saved trips'
  $('quoteBody').innerHTML =
    Object.entries(readSaves())
      .map(
        ([k, a]) =>
          `<button onclick="if(confirm('Open this trip? Save any current changes first.')){document.getElementById('modal').close();resume('${k}')}">${esc(a.name)}</button>`,
      )
      .join('') || '<p>Use Save trip to store this plan in your browser.</p>'
  $('modal').showModal()
}
