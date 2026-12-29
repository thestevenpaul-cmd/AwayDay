function dayCard(s, compact = false) {
  const { day, key, town, picks, used, rows, g } = s
  const field = (label, id, n) =>
    `<label>${label}<input type="time" value="${clock(n)}" onchange="adjust('${key}','${id}',mins(this.value))"></label>`
  const duration = (label, id, n) =>
    `<label>${label}<input type="number" min="5" max="600" value="${n}" onchange="if(this.checkValidity())adjust('${key}','${id}',this.value);else this.reportValidity()"></label>`
  return `<article id="agenda${key}" class="agenda"><div class="flex"><h3>${new Date(day + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short' })} · ${pretty(day)} · ${town}</h3><span class="tag">${used.length}/${picks.length} visits · ~${s.travel} min local travel</span></div>
 ${s.match ? `<p class="tag">${timing(g)}</p>` : ''}
 ${s.problems.length ? `<div class="warn"><b>Needs attention</b>${s.problems.map((p) => '<div>' + esc(p) + '</div>').join('')}<small>Unscheduled selections remain in your budget.</small></div>` : ''}
 <p class="muted">Base · ${esc(spot(s.home).name)}${meals[town] ? ' · Meal idea · ' + esc(meals[town]) : ''}</p>
 <details><summary>Adjust day, travel & opening hours</summary>
 <div class="gridTimes">${field('Day starts', 'start', s.start)}
 <label>Local travel<select onchange="adjust('${key}','pace',this.value)">${[1, 1.25, 1.5].map((n) => `<option value="${n}" ${s.scale === n ? 'selected' : ''}>${n === 1 ? 'Standard' : 'Add ' + Math.round(100 * (n - 1)) + '%'}</option>`).join('')}</select></label>
 ${s.match && g.k !== 'Final' ? field('Kickoff scenario', 'kick', s.kickoff) : ''}
 ${s.event ? duration('Early arrival (min)', 'buffer', s.buffer) + duration('Event length (min)', 'length', s.finish - s.kickoff) : ''}</div>
 ${picks
   .map(
     (
       p,
     ) => `<hr><b>${p.name}</b> · <a target="_blank" rel="noopener noreferrer" href="${sites[p.ix] || maps(p.name + ' ' + town)}">Check hours →</a>
 <label><input type="checkbox" ${p.closed ? 'checked' : ''} onchange="adjust('${key}','x${p.ix}',+this.checked)"> Closed today</label>
 <div class="gridTimes">${field('Open', 'o' + p.ix, p.open) + field('Last entry', 'l' + p.ix, p.last) + field('Close', 'c' + p.ix, p.close) + duration('Visit (min)', 'v' + p.ix, p.duration)}</div>`,
   )
   .join('')}
 </details>
 ${rows.map((r) => `<div class="slotrow ${r.visit ? 'visit' : r.from ? 'moving' : ''}"><b>${clock(r.a)} – ${clock(r.b)}</b><span>${esc(r.label)} ${r.from && !r.custom ? `<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&origin=${r.from.join(',')}&destination=${r.to.join(',')}&travelmode=${r.walk ? 'walking' : 'transit'}">Map →</a>` : ''}</span></div>`).join('')}
 ${compact ? '' : `<button onclick="switchTab('Explore');$('day${day}').scrollIntoView()">Edit visits</button>`}</article>`
}
function itinerary(path) {
  const days = allDays(path),
    last = path[path.length - 1]
  $('body').innerHTML =
    `<div class="box"><h2>Your daily itinerary</h2><p class="muted">All times are estimates in local time. Allow for delays and check connections.</p>
 <p>${days.length} days · ${days.reduce((n, d) => n + d.used.length, 0)} scheduled visits · ${money(total(items))}</p>
 <p class="muted">Local times from your hotel or the city centre. Pending matches use a 14:00 scenario unless edited. Travel and finish times are estimates. Confirm opening hours and actual connections before booking.</p>
 <details><summary>How the day is planned</summary>We test every order of your selected stops, including before and after events. We fit the most visits, then minimise travel. Opening windows are typical planning hours, with daylight or exterior visits for outdoor sites. Check holiday exceptions. Local travel uses distance estimates. Intercity travel starts at the day start. Allow extra time for airport and hotel journeys. Custom events use a 30-minute transfer. Meals can use free time.</details>
 ${days.map((s, i) => `<a class="tag" href="#agenda${s.key}">Day ${i + 1}${s.problems.length ? ' ⚠' : ''}</a> `).join('')}</div>
 ${days.map((s) => dayCard(s)).join('')}<div class="box"><b>${pretty(plus(last.day, last.n))} · Checkout in ${homeTown(last)}</b><p>${checkout(path) ? clock(checkout(path).a) + ' to ' + clock(checkout(path).b) + ' · ' + checkout(path).label + '. ' : ''}Confirm your departure and airport transfer separately.</p></div>`
}

function timing(g) {
  if (g.custom)
    return g.when
      ? 'Local start · ' + pretty(g.when.slice(0, 10)) + ' ' + g.when.slice(11)
      : 'Free day'
  return g.k === 'Final'
    ? '17:00 local · confirmed'
    : 'Kickoff pending · planning for ' +
        clock(pref(g.day + city(g.c), 'kick', 840)) +
        ' local'
}
function route(path) {
  const sequence = path.flatMap((g) =>
      away(g) ? [bed(g), g.c, bed(g)] : [g.c],
    ),
    cities = [...new Set(sequence)]
  const xy = (c) => [
    40 + (DATA.venues[c][1] + 6.23) * 43,
    40 + (55.83 - DATA.venues[c][0]) * 70,
  ]
  $('body').innerHTML =
    `<div class="cols"><div class="map"><b>${profile.airport} → ${airport(bed(path[0]))} &nbsp; / &nbsp; ${airport(bed(path.at(-1)))} → ${profile.airport}</b>
 <svg viewBox="0 0 360 410" aria-label="Schematic route">
 <defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#ffffff25"/></pattern></defs>
 <rect width="360" height="410" fill="url(#grid)"/>
 <path fill="#19504c" d="M90 0H230L210 42 171 55 212 61 245 100 259 140 287 186 278 218 340 240 342 270 309 309 351 322 337 348 229 350 136 397 102 385 165 355 190 322 90 322 139 276 125 223 171 223 192 197 175 140 146 121 129 94 117 114 100 75 123 53 78 60Z M0 94L58 90 75 118 43 169 51 205 30 261 0 271Z"/>
 <polyline points="${sequence.map((c) => xy(c).join(',')).join(' ')}" fill="none" stroke="#c1fa69" stroke-width="3" stroke-dasharray="6 4"/>
 ${cities
   .map((c) => {
     const [x, y] = xy(c),
       left = x > 225 || c === 'Liverpool',
       dy = c.includes('Tottenham') ? -18 : c.includes('Wembley') ? 28 : 4
     return `<a href="#stop${path.findIndex((g) => g.c === c || bed(g) === c)}"><circle cx="${x}" cy="${y}" r="7" fill="#c1fa69"/><text x="${x + (left ? -10 : 10)}" y="${y + dy}" text-anchor="${left ? 'end' : 'start'}">${customMode() ? city(c) : c.replace(/London |[()]/g, '')}</text></a>`
   })
   .join('')}</svg><p>Schematic · tap a city or stop</p>
 ${path.map((g, i) => `<a style="color:#cafa78;padding:6px;display:inline-block" href="#stop${i}">${i + 1}</a>`).join('')}</div>
 <div>${path
   .map((g, i) => {
     const town = city(g.c),
       prev = path[i - 1],
       hours = transition(prev, g).minutes / 60
     return `<article id="stop${i}"><div class="flex"><small>${i + 1} · ${pretty(g.day)}</small>${g.custom ? '' : `<button onclick="skips.push(${g.id});update()">Skip</button>`}</div>
 <h3>${town} · ${esc(title(g))}</h3>
 ${g.custom ? '' : `<p><a target="_blank" rel="noopener noreferrer" href="${maps(stadiumOf(g.c) + ' ' + town)}">${stadiumOf(g.c)} →</a></p>`}
 <p class="tag">${timing(g)}</p>
 <p>${away(g) ? homeTown(g) + ' → ' + town + ' → ' + homeTown(g) + ' · ' : ''}${hours ? 'Transfers ' + hours.toFixed(1) + ' h · ' : ''}${g.n} night(s) in ${homeTown(g)}</p>
 ${Array.from({ length: g.n }, (_, j) => {
   const day = plus(g.day, j),
     town = dayTown(g, j)
   return visits.has(day + town)
     ? `<p>${pretty(day)} · ${visitNames(day + town)}</p>`
     : ''
 }).join('')}
 <button onclick="switchTab('Explore');$('day${g.day}').scrollIntoView()">Explore ${town} →</button></article>`
   })
   .join('')}</div></div>`
}

const towns = Object.keys(places)
const admission = { 0: 16, 2: 27, 3: 16.5, 8: 19, 21: 13.65 }
const priceLinks = {
  0: 'https://www.towerbridge.org.uk/whats-on/entry-to-tower-bridge',
  2: 'https://www.stpauls.co.uk/ticket-types-and-prices',
  3: 'https://www.cardiffcastle.com/visit/tickets/',
  8: 'https://epicchq.com/visit/epic-location-custom-house-quay/',
  21: 'https://www.newcastlecastle.co.uk/visit-us',
}
const visitNames = (k) => Array.from(visits.get(k) || []).join(' · ')
function selectedPlan(s) {
  return s.picks.length ? dayCard(s, true) : ''
}
function explore(path) {
  const agenda = new Map(allDays(path).map((x) => [x.key, x]))
  $('body').innerHTML =
    '<div class="box"><h3>Build your sightseeing days</h3>Select as many stops as you like. Admission amounts are editable estimates per person. Zero assumes an exterior view or general access. A timeline appears below your picks. Hours, visit lengths and travel are estimates. Edit them in the timeline. <a href="#summary">Jump to total ↓</a></div>' +
    path
      .map((g) =>
        Array.from({ length: g.n }, (_, i) => {
          const d = plus(g.day, i),
            town = dayTown(g, i),
            key = d + town
          const computed = agenda.get(key)
          const busy = g.custom ? g.when.startsWith(d) : !i
          return `<article id="day${d}"><div class="flex"><b>${pretty(d)} · ${town}</b><a href="${DATA.guides[town]}" target="_blank" rel="noopener noreferrer">City guide →</a></div>
 <p><a target="_blank" rel="noopener noreferrer" href="${maps('tourist attractions near ' + (g.custom || i ? '' : stadiumOf(g.c) + ' ') + town)}">More nearby →</a></p>
 <p class="muted">${busy ? timing(g) + ' · allow time for entry' : 'Flexible sightseeing day'}</p>
 <div class="sights">${places[town]
   .slice(2)
   .map((p, j) => {
     const ix = towns.indexOf(town) * 3 + j,
       photo = photos[ix],
       selected = visits.get(key)?.has(p) || false
     const line = items.findIndex(
       (x) => x.kind === 'sightseeing' && x.start === d && x.label === p,
     )
     const fee = line < 0 ? admission[ix] || 0 : items[line].cost
     return `<div class="sight ${selected ? 'chosen' : ''}"><img loading="lazy" src="${imageSource(ix)}" alt="${p}, ${town}">
 <div>${
   rank(ix)
     ? '<span class="tag">' +
       tags[ix]
         .filter((k) => style.interests.includes(k))
         .map((k) => topics[k])
         .join(' · ') +
       '</span>'
     : ''
 }<a href="${maps(p + ' ' + town)}"  target="_blank" rel="noopener noreferrer">${p} →</a>
 <p class="muted"><a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent((g.custom || i ? '' : stadiumOf(g.c) + ' ') + town)}&destination=${encodeURIComponent(p + ' ' + town)}">Directions</a> ${priceLinks[ix] ? ` · <a target="_blank" rel="noopener noreferrer" href="${priceLinks[ix]}">Tickets</a>` : ''}</p>
 <p class="muted">${(() => {
   const w = windowFor(ix, d, key)
   return w.closed
     ? 'Normally closed'
     : (w.outdoor ? 'Suggested ' : 'Typical ') +
         clock(w.open) +
         '–' +
         clock(w.close) +
         ' · ' +
         w.duration +
         ' min'
 })()}</p><b>${money(fee)}</b> ${selected ? `<button class="adjust" onclick="edit(${line})">Edit cost</button>` : ''}
 <button class="full ${selected ? 'active' : ''}" aria-pressed="${selected}" onclick="pick('${key}','${town}',${j + 2},this)">${selected ? '✓ Added · Remove' : '+ Add visit'}</button></div></div>`
   })
   .join('')}</div>${selectedPlan(computed)}</article>`
        }).join(''),
      )
      .join('')
  const rows = items.filter((x) => x.kind === 'sightseeing'),
    cost = total(items),
    balance = num('limit') / fx - cost
  $('body').innerHTML +=
    `<div class="box" id="summary" aria-live="polite"><h2>Trip total</h2>
 ${rows.map((r) => `<p class="flex"><span>${pretty(r.start)} · ${r.label}</span><b>${money(r.cost)}</b></p>`).join('')}
 <hr><p class="flex">Trip before sightseeing <b>${money(cost - total(rows))}</b></p>
 <p class="flex">Sightseeing · ${rows.length} visits <b>${money(total(rows))}</b></p>
 <div class="flex"><strong>${money(cost)}</strong><b class="${balance < -0.001 ? 'warn' : 'tag'}">${money(Math.abs(balance))} ${balance < -0.001 ? 'over budget' : 'remaining'}</b></div>
 <p class="muted">Updates automatically as you add or remove visits. Missed visits move automatically when another day in that city fits.</p>
 <button class="dark full" onclick="updateTotal()">Update total & view itinerary →</button></div>
 <details><summary>Photo credits · Wikimedia Commons</summary><p>Resized for offline display. Each photo retains the licence linked below.</p>${photos.map((x, i) => `<p class="muted"><a target="_blank" rel="noopener noreferrer" href="${x.url}">${places[towns[Math.floor(i / 3)]][2 + (i % 3)]}</a> · ${esc(x.by)} · ${x.lic}</p>`).join('')}</details>`
}
function pick(key, town, i, button) {
  const set = visits.get(key) || new Set(),
    p = places[town][i]
  automatic.delete(JSON.stringify([key, p]))
  if (set.has(p)) set.delete(p)
  else set.add(p)
  if (set.size) visits.set(key, set)
  else visits.delete(key)
  if (!customMode() && total(build(current)) > num('limit') / fx + 1e-7) {
    set.delete(p)
    button.textContent = 'Over budget · increase limit'
    return
  }
  const anchor = button.closest('article'),
    top = anchor.getBoundingClientRect().top
  render()
  window.scrollBy(0, $(anchor.id).getBoundingClientRect().top - top)
}
function updateTotal() {
  switchTab('Itinerary')
  $('output').scrollIntoView()
}
function ballot(path) {
  const chance = 1 - path.reduce((n, g) => n * (1 - odds[g.k]), 1)
  $('body').innerHTML =
    `<div class="box"><h2>${(100 * chance).toFixed(1)}% chance of at least one</h2>
 <p>Illustrative independent draws, not UEFA probabilities.</p>
 <button class="dark" onclick="simulate()">Simulate ticket draw</button>
 <b>${Object.keys(draw).length ? Object.values(draw).filter(Boolean).length + ' won' : ''}</b>
 ${path.map((g) => `<hr>${pretty(g.day)} · ${title(g)} · ${odds[g.k] * 100}% <b>${g.id in draw ? (draw[g.id] ? 'Won' : 'Missed') : ''}</b>`).join('')}</div>`
}
function simulate() {
  draw = Object.fromEntries(
    current.map((g) => [g.id, Math.random() < odds[g.k]]),
  )
  ballot(current)
}
function prices() {
  const groups = {}
  for (const r of items) groups[r.kind] = (groups[r.kind] || 0) + r.cost
  $('body').innerHTML = `<div class="box"><h3>Where the money goes</h3>
 ${Object.entries(groups)
   .map(
     ([k, v]) =>
       `<div class="flex"><b>${k.toUpperCase()}</b>${money(v)}</div><progress aria-label="${k}" max="${total(items) || 1}" value="${v}"></progress>`,
   )
   .join('')}
 <p class="muted">Every cost is editable. Enter your share per person. Updates change totals immediately. Route selection uses baseline allowances.</p></div>
 ${items
   .map(
     (
       r,
       i,
     ) => `<article><div class="flex"><small>${r.kind} · ${r.start ? pretty(r.start) : 'Whole trip'}${r.end ? ' – ' + pretty(r.end) : ''}</small><b>${money(r.cost)}</b></div>
 <h3>${esc(r.label)} ${r.b ? ' · ' + r.a + ' → ' + r.b : ''}</h3>
 <p class="muted">${esc(r.source)}</p><div class="flex"><button onclick="edit(${i})">Edit amount</button>
 ${overrides.has(r.key) ? `<button onclick="overrides.delete(items[${i}].key);render()">Restore estimate</button>` : ''}</div></article>`,
   )
   .join('')}`
}
function edit(i) {
  const r = items[i]
  $('quoteTitle').textContent = r.label
  $('quoteBody').innerHTML =
    `<form id="manual"><label>Amount per traveller in ${currency}<input id="newPrice" type="number" max="1000000000000" min="0" step="any" value="${rounded(r.cost * fx)}" required></label><button class="dark">Apply amount</button></form>`
  $('manual').onsubmit = (e) => {
    e.preventDefault()
    use(i, num('newPrice') / fx, 'Manual entry')
  }
  $('modal').showModal()
}
function use(i, cost, source) {
  if (
    !customMode() &&
    total(items) - items[i].cost + cost > num('limit') / fx + 1e-7
  ) {
    $('newPrice').setCustomValidity(
      'This exceeds your trip budget. Raise the limit first.',
    )
    $('newPrice').oninput = () => $('newPrice').setCustomValidity('')
    $('newPrice').reportValidity()
    return
  }
  if (items[i].kind === 'sightseeing')
    automatic.delete(
      JSON.stringify([items[i].start + items[i].a, items[i].label]),
    )
  overrides.set(items[i].key, { cost, source })
  $('modal').close()
  render()
}
function exportTrip() {
  const rows = [
    ['Generated with', 'AwayDay 1.0', 'Project by', 'Steven Paul Kavalippadan'],
    [
      'Departure',
      profile.country,
      profile.airport,
      'Currency',
      currency,
      'GBP rate',
      fx,
    ],
    [
      'Favourite team',
      profile.team || 'Neutral',
      profile.team ? profile.slot : '',
    ],
    ['Day', 'City', 'Activity', 'Timing', 'Visit'],
  ]
  current.forEach((g) => {
    for (let i = 0; i < g.n; i++) {
      const d = plus(g.day, i),
        town = dayTown(g, i)
      rows.push([
        d,
        town,
        i ? 'Stay' : title(g),
        g.custom ? (g.when.startsWith(d) ? timing(g) : '') : i ? '' : timing(g),
        visitNames(d + town) || '',
      ])
    }
  })
  rows.push([], ['Day', 'City', 'Start', 'End', 'Planned activity (estimated)'])
  for (const s of allDays(current)) {
    for (const r of s.rows)
      rows.push([s.day, s.town, clock(r.a), clock(r.b), r.label])
    for (const problem of s.problems)
      rows.push([s.day, s.town, '', '', problem])
  }
  const exit = checkout(current)
  if (exit)
    rows.push([exit.day, exit.town, clock(exit.a), clock(exit.b), exit.label])
  rows.push(
    [],
    ['Cost item', 'From / location', 'To', 'Start', 'End', currency, 'Source'],
    ...items.map((r) => [
      r.label,
      r.a,
      r.b,
      r.start,
      r.end,
      rounded(r.cost * fx),
      r.source,
    ]),
    ['Total', '', '', '', '', rounded(total(items) * fx)],
  )
  const quote = (x) =>
    '"' +
    String(x)
      .replace(/^([\s]*[=+@-])/, "'$1")
      .replace(/"/g, '""') +
    '"'
  rows.push(
    [],
    ['Group size', style.party],
    ['Projected total', rounded(groupCost() * fx)],
    ['Paid by', 'Expense', currency],
    ...log.map((x) => [x.who + 1, x.what, x.cents / 100]),
  )
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob(
      ['\ufeff' + rows.map((r) => r.map(quote).join(',')).join('\r\n')],
      { type: 'text/csv;charset=utf-8' },
    ),
  )
  link.download = 'AwayDay.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 2000)
}
