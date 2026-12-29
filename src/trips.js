const topics = [
  'History',
  'Art & museums',
  'Nature',
  'Shopping',
  'Food',
  'Nightlife',
  'Football',
  'Architecture',
]
const tags = [
  [0, 7],
  [3, 4, 7],
  [0, 7],
  [0, 7],
  [2],
  [1, 0],
  [1, 0],
  [2],
  [0, 1],
  [4, 5, 7],
  [0, 2],
  [7, 1, 5],
  [1],
  [0, 7],
  [0, 7],
  [4, 5, 0],
  [7, 0],
  [1, 0, 6],
  [1],
  [3, 4],
  [7, 5],
  [0],
  [0, 3],
  [2],
]
$('interests').innerHTML = topics
  .map(
    (t, i) =>
      `<label><input type="checkbox" value="${i}" ${[0, 4, 6].includes(i) ? 'checked' : ''}><span>${t}</span></label>`,
  )
  .join('')
let automatic = new Set()
let style = {},
  bases = {},
  log = [],
  moves = [],
  chat = [],
  meals = {},
  autoDone = new Set(),
  mapView = null,
  mapDay = 0,
  activeSave = '',
  saveName = '',
  lastGroup = []
function step(next) {
  window.scrollTo(0, 0)
  $('welcome').hidden = next
  $('departure').hidden = !next
  if (!next) showLibrary()
}
$('next').onclick = () => {
  if (!num('party') || !$('party').checkValidity())
    return ($('quizNote').textContent = 'Choose 1 to 20 travellers.')
  step(true)
}
function newProfile() {
  $('guests').value = val('party')
  style = {
    interests: checked('interests').map(Number),
    speed: num('speed'),
    food: val('food'),
    meal: val('meal'),
    party: num('party'),
    auto: $('autoPick').checked,
  }
  bases = {}
  log = []
  moves = []
  chat = []
  meals = {}
  autoDone.clear()
  automatic.clear()
  mapDay = 0
  activeSave = ''
  saveName = ''
}
function rank(ix) {
  return tags[ix].filter((x) => style.interests.includes(x)).length
}
function tryVisit(s, p) {
  const set = visits.get(s.key) || new Set()
  if (set.has(p) || set.size >= style.speed) return false
  set.add(p)
  visits.set(s.key, set)
  const check = allDays(current).find((x) => x.key === s.key)
  if (check.used.length === set.size && !check.problems.length) return true
  set.delete(p)
  if (!set.size) visits.delete(s.key)
  return false
}
function personalise() {
  // When a route changes, remove only optional auto picks if the new base consumes the budget.
  if (total(build(current)) * fx > num('limit') + 0.001) {
    for (const token of [...automatic].reverse()) {
      const [key, p] = JSON.parse(token)
      if (!visits.get(key)?.has(p)) continue
      const cost = total(build(current))
      visits.get(key).delete(p)
      if (total(build(current)) >= cost) {
        visits.get(key).add(p)
        continue
      }
      if (!visits.get(key).size) visits.delete(key)
      automatic.delete(token)
      moves.push(
        p + ' removed from automatic suggestions to keep costs within budget.',
      )
      if (total(build(current)) * fx <= num('limit') + 0.001) break
    }
  }

  const days = allDays(current),
    seen = new Set()
  for (const s of days) for (const p of s.picks) seen.add(p.name)
  for (const s of days) {
    if (!style.auto || autoDone.has(s.key)) continue
    autoDone.add(s.key)
    const order = [0, 1, 2]
      .map((j) => 3 * towns.indexOf(s.town) + j)
      .sort((a, b) => rank(b) - rank(a))
    for (const ix of order) {
      const p = places[s.town][(ix % 3) + 2]
      if (
        seen.has(p) ||
        !rank(ix) ||
        total(build(current)) + (admission[ix] || 0) > num('limit') / fx
      )
        continue
      if (tryVisit(s, p)) {
        seen.add(p)
        automatic.add(JSON.stringify([s.key, p]))
      }
    }
  }
}
function relocate() {
  const days = allDays(current)
  for (const s of days) {
    for (const p of s.picks) {
      if (s.used.includes(p) || !visits.get(s.key)?.has(p.name)) continue
      const candidates = days
        .filter((d) => d.town === s.town && d.key !== s.key)
        .sort(
          (a, b) =>
            (a.day < s.day) - (b.day < s.day) ||
            Math.abs(diff(s.day, a.day)) - Math.abs(diff(s.day, b.day)),
        )
      for (const d of candidates) {
        if (!tryVisit(d, p.name)) continue
        const old = JSON.stringify([
            'sightseeing',
            p.name,
            s.town,
            '',
            s.day,
            '',
          ]),
          fresh = JSON.stringify(['sightseeing', p.name, s.town, '', d.day, ''])
        if (overrides.has(old)) {
          overrides.set(fresh, overrides.get(old))
          overrides.delete(old)
        }
        if (automatic.delete(JSON.stringify([s.key, p.name])))
          automatic.add(JSON.stringify([d.key, p.name]))
        visits.get(s.key).delete(p.name)
        if (!visits.get(s.key).size) visits.delete(s.key)
        moves.push(
          p.name +
            ' moved from ' +
            pretty(s.day) +
            ' to ' +
            pretty(d.day) +
            ' to fit your schedule.',
        )
        break
      }
    }
  }
}
const groupCost = () => total(items) * style.party
function readSaves() {
  try {
    return readRecords()
  } catch {
    return {}
  }
}
function showLibrary() {
  const all = readSaves()
  $('library').innerHTML =
    '<h3 style="margin-top:16px">Saved on this browser</h3>' +
    (Object.keys(all).length
      ? Object.keys(all)
          .filter((k) => /^t[0-9]+$/.test(k))
          .map(
            (k) =>
              `<div class="flex shelf"><button type="button" onclick="resume('${k}')">${esc(all[k].name)} →</button><button type="button" onclick="forget('${k}')">Delete</button></div>`,
          )
          .join('')
      : '<p class="muted">Save a trip to resume it here later.</p>')
}
function forget(k) {
  if (confirm('Delete this saved trip?')) {
    let a = readSaves()
    delete a[k]
    localStorage.setItem('awayday.v4', JSON.stringify(a))
    showLibrary()
  }
}
function snapshot() {
  const controls = {}
  document
    .querySelectorAll('#intro input,#intro select,aside input,aside select')
    .forEach((x) => {
      if (x.id) controls[x.id] = x.type === 'checkbox' ? x.checked : x.value
    })
  return {
    name: saveName,
    controls,
    checks: ['venues', 'stages', 'interests'].map(checked),
    style,
    profile,
    fx,
    currency,
    goal,
    skips,
    custom,
    preferences: [...preferences],
    visits: [...visits].map(([k, s]) => [k, [...s]]),
    overrides: [...overrides],
    autoDone: [...autoDone],
    automatic: [...automatic],
    bases,
    log,
    meals,
    moves,
    rate: $('fxnote').textContent,
  }
}
function saveTrip() {
  const name = prompt(
    'Trip name. A new name creates a separate copy.',
    saveName || profile.airport + ' · ' + pretty(current[0].day),
  )
  if (!name || !name.trim()) return
  if (name !== saveName || !activeSave) activeSave = 't' + Date.now()
  saveName = name.trim().slice(0, 65)
  try {
    const a = readSaves()
    a[activeSave] = snapshot()
    localStorage.setItem('awayday.v4', JSON.stringify(a))
    $('saveNote').textContent = 'Saved · ' + saveName
  } catch {
    $('saveNote').textContent =
      'Browser storage unavailable. Allow local storage or export your itinerary.'
  }
}
function resume(id) {
  try {
    restoreSaved(id)
  } catch {
    $('work').hidden = true
    $('home').hidden = false
    step(false)
    $('quizNote').textContent =
      'That trip could not be reopened. Start another plan or try a different save.'
  }
}
function restoreSaved(id) {
  const a = readSaves()[id]
  if (!a) return
  $('stayIntro').value = 'balanced'
  for (const [k, v] of Object.entries(a.controls)) {
    const node = $(k)
    if (node) node[node.type === 'checkbox' ? 'checked' : 'value'] = v
  }
  ;['venues', 'stages', 'interests'].forEach((k, i) =>
    document
      .querySelectorAll('#' + k + ' input')
      .forEach((x) => (x.checked = a.checks[i].includes(x.value))),
  )
  $('mode').onchange()
  $('airport').oninput()
  $('unit').textContent = '(' + a.currency + ')'
  $('fx').readOnly = a.currency === 'GBP'
  $('fxnote').textContent = a.rate
  $('createTrip').click()
  ;({
    style,
    profile,
    fx,
    currency,
    goal,
    skips,
    custom,
    bases,
    log,
    meals,
    moves,
  } = a)
  for (const [k, v] of Object.entries(a.controls)) {
    const node = $(k)
    if (node) node[node.type === 'checkbox' ? 'checked' : 'value'] = v
  }
  ;['venues', 'stages', 'interests'].forEach((k, i) =>
    document
      .querySelectorAll('#' + k + ' input')
      .forEach((x) => (x.checked = a.checks[i].includes(x.value))),
  )
  $('party').value = $('guests').value = style.party
  automatic = new Set(a.automatic || [])
  autoDone = new Set(a.autoDone)
  visits = new Map(a.visits.map(([k, v]) => [k, new Set(v)]))
  overrides = new Map(a.overrides)
  preferences.clear()
  a.preferences.forEach(([k, v]) => preferences.set(k, v))
  activeSave = id
  saveName = a.name
  tab = 'Overview'
  step(true)
  update()
}
function friends() {
  const n = style.party,
    paid = Array(n).fill(0)
  for (const x of log) paid[x.who] += x.cents
  const sum = paid.reduce((a, b) => a + b, 0),
    share = Math.floor(sum / n)
  const balance = paid.map((v, i) => v - share - (i < sum % n ? 1 : 0)),
    transfers = []
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      if (balance[i] >= 0 || balance[j] <= 0) continue
      const amt = Math.min(-balance[i], balance[j])
      balance[i] += amt
      balance[j] -= amt
      transfers.push(
        'Traveller ' +
          (i + 1) +
          ' pays Traveller ' +
          (j + 1) +
          ' ' +
          money(amt / 100 / fx),
      )
    }
  $('body').innerHTML =
    `<div class="box"><h2>Split expenses · ${n} travellers</h2>
 <div class="row"><div>Projected group total<strong>${money(groupCost())}</strong></div><div>Per traveller<strong>${money(total(items))}</strong></div></div>
 <p class="muted">${roomText()} Estimated room costs are divided equally. This separate ledger splits actual payments equally without adding them to the estimate.</p>
 <form id="pay"><label>Expense<input id="what" required maxlength="65" placeholder="Shared taxi"></label><div class="row"><label>Paid by<select id="who">${opts(paid.map((x, i) => [i, 'Traveller ' + (i + 1)]))}</select></label><label>Total (${currency})<input required id="spent" type="number" min=".01" step=".01" max="99999999"></label></div><button class="dark">Add payment</button></form></div>
 <div class="box"><h3>Paid so far · ${money(sum / 100 / fx)}</h3>${log.map((x, i) => `<p class="flex">${esc(x.what)} · Traveller ${x.who + 1} · ${money(x.cents / 100 / fx)}<button onclick="log.splice(${i},1);friends()">Remove</button></p>`).join('')}
 <hr><h3>Settle up</h3>${transfers.map((t) => '<p>' + t + '</p>').join('') || 'No transfers due.'}</div>`
  $('pay').onsubmit = (e) => {
    e.preventDefault()
    log.push({
      what: val('what'),
      who: num('who'),
      cents: Math.round(num('spent') * 100),
    })
    friends()
  }
}
const cityList = () => [
  ...new Set(current.flatMap((g) => [city(g.c), homeTown(g)])),
]
function stays() {
  $('body').innerHTML =
    `<div class="box"><h2>Where are you staying?</h2><p>Set a hotel in each city. Your days will start and finish there. Use the prefilled centre or enter your hotel name and coordinates.</p><p class="muted"> Room prices are separate in Prices.</p></div>` +
    [...new Set(current.map(homeTown))]
      .map(
        (
          t,
        ) => `<article><h3>${t}</h3><label>Hotel name or street address<input maxlength="100" id="hotel${t}" value="${esc(bases[t]?.name || '')}"></label>
 <div class="flex"><a target="_blank" rel="noopener noreferrer" href="${maps('hotels in ' + t)}">Google Maps →</a></div>
 <div id="results${t}"></div>
 <div class="row"><label>Latitude<input id="lat${t}" type="number" step="any" value="${(bases[t]?.pos || centres[t])[0]}"></label><label>Longitude<input id="lng${t}" type="number" step="any" value="${(bases[t]?.pos || centres[t])[1]}"></label></div>
 <button class="dark" onclick="useBase('${t}')">Use as daily base</button> <button onclick="delete bases['${t}'];update()">Use centre</button><p class="muted" id="error${t}">${bases[t] ? 'Current hotel · ' + esc(bases[t].name) : 'City centre coordinates shown. Replace both with hotel coordinates.'}</p></article>`,
      )
      .join('')
}
function useBase(t) {
  const pos = [num('lat' + t), num('lng' + t)],
    name = val('hotel' + t).trim()
  if (
    !name ||
    !val('lat' + t) ||
    !val('lng' + t) ||
    Math.hypot(...pos.map((x, i) => x - centres[t][i])) > 0.45 ||
    pos.join() === centres[t].join()
  )
    return ($('error' + t).textContent =
      'Enter a hotel name and coordinates close to this city, different from the centre.')
  bases[t] = { name, pos }
  update()
}
const dining = {
  London: ['Mildreds Soho', 'Tangra Soho', 'Leadenhall Market'],
  Cardiff: [
    'Honest Burgers Cardiff',
    'YO! Cardiff St David’s',
    'Morgan Arcade',
  ],
  Manchester: ['Bundobust', 'Dishoom Manchester', 'Mowgli Corn Exchange'],
  Liverpool: ['Lunyalita', 'Bakchich', 'The Art School'],
  Dublin: ['Cornucopia', 'Taste of India', 'Glas Restaurant'],
  Glasgow: ['Mono Café Bar', 'Dishoom Glasgow', 'The Buttery'],
  Birmingham: ['Land Restaurant', 'Dishoom Birmingham', 'Rudy’s Pizza'],
  Newcastle: ['Super Natural Cafe', 'Chaophraya Newcastle', 'The Carriage'],
}
const foodQuery = (t) =>
  [
    style.meal,
    style.food,
    'restaurants in',
    t,
    t === 'Dublin' ? 'Ireland' : 'UK',
  ].join(' ')
function diningTab() {
  $('body').innerHTML =
    `<div class="box"><h2>Food stops</h2><p>${style.food} · ${style.meal}</p><p>Shortlist a place for each city. Check menus, dietary requirements and availability directly. Meals use your daily allowance. </p></div>` +
    cityList()
      .map((t) => {
        const order =
          style.food === 'Indian'
            ? [1, 0, 2]
            : ['Vegan', 'Vegetarian'].includes(style.food)
              ? [0, 2, 1]
              : style.meal === 'Fine dining'
                ? [2, 1, 0]
                : [1, 2, 0]
        return `<article><h3>${t}</h3><div class="flex"><a href="${maps(foodQuery(t))}" target="_blank" rel="noopener noreferrer">Find ${style.food.toLowerCase()} nearby →</a></div>
 <div id="results${t}"></div><p class="muted">Local ideas · dietary suitability unverified</p>
 ${order.map((i) => `<div class="flex shelf"><a target="_blank" rel="noopener noreferrer" href="${maps(dining[t][i] + ' ' + t)}">${dining[t][i]} →</a><button onclick="meals['${t}']=dining['${t}'][${i}];render()">Shortlist</button></div>`).join('')}
 ${meals[t] ? `<p class="tag">Meal idea · ${esc(meals[t])}</p> <button onclick="delete meals['${t}'];render()">Clear</button>` : ''}</article>`
      })
      .join('')
}
function asUTC(day, m) {
  const guess = Date.parse(day + 'T00:00Z') + m * 60000
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London',
      hour: '2-digit',
      hourCycle: 'h23',
    })
      .format(new Date(guess))
      .slice(0, 2),
  )
  return new Date(
    guess - ((hour - new Date(guess).getUTCHours() + 24) % 24) * 3600000,
  ).toISOString()
}
function travelLeg(day, a, b, scale) {
  return leg(a, b, scale)
}
function mapTab() {
  const days = allDays(current)
  if (mapDay >= days.length) mapDay = 0
  const d = days[mapDay],
    list = [],
    town = d.town
  const add = (pos, name, color) => list.push({ pos, name, color })
  add(spot(d.home).pos, spot(d.home).name, '#103e4a')
  if (d.home !== town) add(centres[town], town + ' station', '#395ea0')
  for (const row of d.rows)
    if (
      row.from &&
      !list.some((x) => x.pos === row.from) &&
      row.label.startsWith('Transfer')
    )
      add(row.from, 'Previous base', '#395ea0')
  if (d.match) add(DATA.venues[d.g.c], stadiumOf(d.g.c), '#b54025')
  for (let i = 0; i < 3; i++) {
    const name = places[town][i + 2]
    add(
      coords[towns.indexOf(town) * 3 + i],
      name,
      d.used.some((x) => x.name === name) ? '#04775d' : '#6d7385',
    )
  }
  $('body').innerHTML = `<div class="box"><h2>Explore the route</h2>
 <label>Choose a day<select id="mapDate" onchange="mapDay=+this.value;render()">${opts(days.map((x, i) => [i, pretty(x.day) + ' · ' + x.town]))}</select></label>
 <div id="atlas"></div><p class="muted" id="tileNote">Green marks scheduled visits, grey marks other sights. Lines connect stops in order. This offline plot uses geographic coordinates and distance rings, without street tiles.</p>
 ${list.map((x, i) => `<div class="flex shelf"><button style="color:${x.color}" onclick="focusPin(${i})">${i + 1} · ${esc(x.name)}</button><a target="_blank" rel="noopener noreferrer" href="${maps(x.pos.join(','))}">Maps →</a></div>`).join('')}</div>${dayCard(d)}`
  $('mapDate').value = mapDay
  const m = (mapView = L.map('atlas', {
    scrollWheelZoom: false,
    minZoom: 4,
    maxZoom: 18,
    attributionControl: false,
  }).fitBounds(
    list.map((x) => x.pos),
    { padding: [25, 25], maxZoom: 15 },
  ))
  L.control.scale({ imperial: false }).addTo(m)
  const origin = list[0].pos
  for (const radius of [500, 1000, 2000, 5000, 10000])
    L.circle(origin, {
      radius,
      weight: 1,
      fill: false,
      color: '#69968b',
      dashArray: '3 5',
      interactive: false,
    }).addTo(m)
  for (const r of d.rows)
    if (r.from && !r.custom)
      L.polyline([r.from, r.to], { color: '#087866', dashArray: '6 5' }).addTo(
        m,
      )
  lastGroup = list.map((x, i) =>
    L.marker(x.pos, {
      icon: L.divIcon({
        className: 'pin',
        html: `<b style="background:${x.color}">${i + 1}</b>`,
        iconSize: [30, 30],
      }),
    })
      .addTo(m)
      .bindPopup(esc(x.name)),
  )
}
function focusPin(i) {
  mapView.setView(lastGroup[i].getLatLng(), 15)
  lastGroup[i].openPopup()
}
function events() {
  const list = []
  for (const d of allDays(current)) {
    if (d.problems.some((p) => p.startsWith('Start at least'))) continue
    for (const r of d.rows)
      if (r.a < r.b && !r.label.startsWith('Free time')) {
        const stamp = (m) =>
          asUTC(d.day, m).replace(/[-:]/g, '').replace('.000', '')
        list.push({
          a: stamp(r.a),
          b: stamp(r.b),
          label: r.label,
          town:
            r.label.startsWith('Train ·') ||
            r.label.startsWith('Back to ') ||
            r.label.startsWith('Station access')
              ? d.home
              : d.town,
          day: d.day,
          time: clock(r.a),
        })
      }
  }
  const exit = checkout(current)
  if (exit) {
    const stamp = (m) =>
      asUTC(exit.day, m).replace(/[-:]/g, '').replace('.000', '')
    list.push({
      ...exit,
      time: clock(exit.a),
      a: stamp(exit.a),
      b: stamp(exit.b),
    })
  }
  return list
}
function calendarTab() {
  const rows = events()
  $('body').innerHTML =
    `<div class="box"><h2>Calendar</h2><p>Download all timed activities for Google Calendar, Outlook or Apple Calendar. In Google Calendar use Settings → Import & export → Import. Or add a single item below.</p><p class="warn">These are provisional holds. Free time, impossible arrival days and unscheduled stops are omitted. Re-importing may duplicate events.</p><button class="dark" onclick="ics()">Download ${rows.length} events (.ics)</button></div><div class="box">${rows.map((r) => `<div class="flex shelf"><span>${pretty(r.day)} · ${r.time} · ${esc(r.label)}</span><a target="_blank" rel="noopener noreferrer" href="https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: 'AwayDay · ' + r.label, location: r.town, dates: r.a + '/' + r.b, details: 'Provisional itinerary' })}">+ Google Calendar →</a></div>`).join('')}</div>`
}
function ics() {
  const txt = (s) =>
    s
      .replace(/\\/g, '\\\\')
      .replace(/[,;]/g, (c) => '\\' + c)
      .replace(/[\r\n]+/g, '\\n')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Steven Paul Kavalippadan//AwayDay 1.0//EN',
  ]
  events().forEach((r, i) =>
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + r.a + '-' + i + '@awayday.local',
      'DTSTAMP:' + stamp,
      'DTSTART:' + r.a,
      'DTEND:' + r.b,
      'SUMMARY:' + txt(r.label),
      'DESCRIPTION:Generated with AwayDay by Steven Paul Kavalippadan. Provisional plan.',
      'LOCATION:' + txt(r.town),
      'STATUS:TENTATIVE',
      'END:VEVENT',
    ),
  )
  lines.push('END:VCALENDAR')
  const fold = (s) => {
    let out = '',
      len = 0
    for (const c of s) {
      const n = new TextEncoder().encode(c).length
      if (len + n > 73) {
        out += '\r\n '
        len = 1
      }
      out += c
      len += n
    }
    return out
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([lines.map(fold).join('\r\n') + '\r\n'], {
      type: 'text/calendar;charset=utf-8',
    }),
  )
  a.download = 'AwayDay.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
function assistantTab() {
  $('body').innerHTML =
    `<div class="box"><h2>Trip companion</h2><p>Search this itinerary by day number, cost, food or conflicts. Answers use only your current plan.</p>
 <div class="flex">${['My budget', 'Schedule conflicts', 'Dinner ideas', 'Next day'].map((t) => `<button onclick="quick('${t}')">${t}</button>`).join('')}</div><div id="messages">${chat.map((x) => `<p class="bubble"><b>${x.role}</b><br>${esc(x.text)}</p>`).join('')}</div>
 <textarea maxlength="800" id="question" placeholder="Try “day 2” or “budget”"></textarea>
 <button onclick="quick(val('question'))">Quick answer</button></div>`
}
function quick(q) {
  if (!q.trim()) return
  const days = allDays(current),
    d =
      days[
        Math.max(
          0,
          Math.min(days.length - 1, Number((q.match(/\d+/) || [2])[0]) - 1),
        )
      ]
  let answer = 'Try “budget”, “food”, “conflicts” or “day 1”.'
  if (/budget|money|cost|spend/i.test(q))
    answer =
      money(total(items)) +
      ' per person · ' +
      money(groupCost()) +
      ' for the group. Budget difference per person ' +
      money(num('limit') / fx - total(items))
  else if (/conflict|miss|fit/i.test(q))
    answer =
      days
        .flatMap((x) => x.problems.map((p) => pretty(x.day) + ' · ' + p))
        .join('\n') || 'No scheduling conflicts under your current assumptions.'
  else if (/food|eat|dinner|meal/i.test(q))
    answer =
      cityList()
        .map((t) => t + ' · ' + (meals[t] || dining[t][0]))
        .join('\n') + '\nCheck Food for more options.'
  else if (/day|plan|itinerary/i.test(q))
    answer =
      pretty(d.day) +
      ' · ' +
      d.town +
      '\n' +
      d.rows.map((r) => clock(r.a) + ' ' + r.label).join('\n')
  chat.push({ role: 'You', text: q }, { role: 'Planner', text: answer })
  assistantTab()
}
