const favourite = (g) =>
  profile.team && g.f.split('-').includes(profile.slot) ? 1 : 0
const title = (g) =>
  g.custom
    ? g.f
    : g.k === 'group'
      ? g.f
          .split('-')
          .map((x) => (profile.team && x === profile.slot ? profile.team : x))
          .join(' v ')
      : stages[g.k]
function move(a, b) {
  if (a === b) return [0, 0]
  if (city(a) === city(b)) return [0, 0]
  if ([a, b].includes('Manchester') && [a, b].includes('Liverpool'))
    return [55 / 60, DATA.routes[a][b][1]]
  return DATA.routes[a][b]
}
// Rule out any arrival which misses the entry window even without sightseeing.
function canArrive(g, prev) {
  return arrivalTest({ ...g }, prev)
}
// State at a fixture: prior nights in this base, previous distinct base,
// and whether the previous completed stay lasted a single night.
function stayStep(p, e, policy) {
  const nights = Math.min(3, p.run + e.days)
  if (!e.change)
    return { run: nights, prior: p.prior, short: p.short, units: 0 }
  const one = nights === 1
  const units =
    policy.min === 0
      ? 0
      : 14 +
        8 * Math.max(0, policy.min - nights) +
        (one && p.short ? 6 : 0) +
        (p.prior === e.to ? 8 : 0)
  return { run: 0, prior: e.from, short: one, units }
}
function policyFor(mode, stay) {
  const min = { budget: 0, balanced: 2, comfort: 3 }[stay]
  return {
    min,
    factor:
      (min === 3 ? 1.5 : 1) *
      { count: 0.35, balanced: 1, stage: 0.06, easy: 0.025 }[mode],
  }
}
function solve(list, mode) {
  list = list.flatMap(optionsFor).filter((g) => arrivalTest(g, null))

  const policy = policyFor(mode, val('stayMode'))
  const max = num('days'),
    required = profile.team ? num('minGames') : 0,
    knock = $('ko').checked
  const weight = (g) =>
    favourite(g) * 100000 +
    (mode === 'count'
      ? 1000
      : mode === 'balanced'
        ? 100
        : mode === 'easy'
          ? 1
          : { group: 3, R16: 5, QF: 7, SF: 9, Final: 12 }[g.k])
  const penalty = { count: 1, balanced: 2, easy: 0.45, stage: 0.2 }[mode]
  let best = null
  const cap = num('limit') / fx,
    daily = num('daily') / fx,
    fixed = (num('flights') + num('extra')) / fx
  const edges = list.map((a, j) =>
    list.flatMap((b, k) => {
      const n = diff(a.day, b.day)
      if (k <= j || n <= 0 || n >= max || !canArrive(b, a)) return []
      const tr = transition(a, b),
        hrs = tr.minutes / 60
      return [
        {
          k,
          days: n,
          change: tr.change,
          from: homeTown(a),
          to: homeTown(b),
          extra: tr.extra + ticket[b.k] + n * daily,
          points: Math.round((weight(b) - hrs * penalty) * 1000),
          fav: favourite(b),
          ko: b.k !== 'group',
        },
      ]
    }),
  )
  for (let i = 0; i < list.length; i++) {
    const first = list[i],
      front = list.map(() => [])
    const state = (f, k) => Math.min(f, required) * 2 + Number(k && knock)
    const last = list.findIndex((g) => diff(first.day, g.day) >= max)
    const end = last < 0 ? list.length : last
    const fav = favourite(first),
      ko = first.k !== 'group'
    front[i].push({
      cost: fixed + daily + ticket[first.k] + transition(null, first).extra,
      score: Math.round(
        (weight(first) - (transition(null, first).minutes / 60) * penalty) *
          1000,
      ),
      fav,
      ko,
      state: state(fav, ko),
      run: 0,
      prior: '',
      short: false,
      prev: null,
      g: first,
    })
    for (let j = i; j < end; j++) {
      const a = list[j],
        high = new Map(),
        bestByRequirement = Array(8).fill(-Infinity)
      // After the next move only the previous single-night flag can differ.
      // 16 missing-night + 8 reversal + 6 pair + 6 next pair bounds future advantage.
      const bound = 36000 * policy.factor
      // At a fixed endpoint, cheaper paths with equal or better scores dominate.
      front[j].sort((x, y) => x.cost - y.cost || y.score - x.score)
      for (const p of front[j]) {
        if (p.score + bound < bestByRequirement[p.state]) continue
        bestByRequirement[p.state] = Math.max(
          bestByRequirement[p.state],
          p.score,
        )
        const signature = policy.min
          ? [p.state, p.run, p.prior, +p.short].join('|')
          : p.state
        if (
          p.cost > cap + 1e-7 ||
          p.score <= (high.get(signature) ?? -Infinity)
        )
          continue
        high.set(signature, p.score)
        const lastPenalty =
          p.prev && policy.min
            ? 8 * Math.max(0, policy.min - p.run - 1) +
              (p.run === 0 && p.short ? 6 : 0)
            : 0
        const finalScore =
          p.score -
          Math.round(lastPenalty * policy.factor * 1000) -
          Math.round(
            ((airportMinutes[homeTown(p.g)] + access(homeTown(p.g))) *
              penalty *
              1000) /
              60,
          )
        if (
          p.fav >= required &&
          (!knock || p.ko) &&
          (!best ||
            finalScore > best.finalScore ||
            (finalScore === best.finalScore && p.cost < best.cost))
        )
          best = { ...p, finalScore }
        for (const e of edges[j]) {
          if (e.k >= end) break
          const cost = p.cost + e.extra
          if (cost > cap + 1e-7) continue
          const fav = p.fav + e.fav,
            ko = p.ko || e.ko
          const stay = stayStep(p, e, policy)
          front[e.k].push({
            run: stay.run,
            prior: stay.prior,
            short: stay.short,
            cost,
            score:
              p.score +
              e.points -
              Math.round(stay.units * policy.factor * 1000),
            fav,
            ko,
            state: state(fav, ko),
            prev: p,
            g: list[e.k],
          })
        }
      }
      front[j] = []
    }
  }
  const path = []
  for (let p = best; p; p = p.prev) path.unshift(p.g)
  if (!path.length) return []
  const selected = path.map((g, i) => ({
    ...g,
    n: path[i + 1] ? diff(g.day, path[i + 1].day) : 1,
  }))
  return alternatives(selected)[val('stayMode')] || selected
}
$('demo').onclick = () => {
  $('country').value = 'AE'
  $('country').onchange()
  $('mode').value = 'euro'
  $('mode').onchange()
  $('team').value = ''
  $('team').onchange()
  $('createTrip').click()
  if (!profile || customMode()) return
  goal = 'balanced'
  $('days').value = 20
  $('minGames').value = 0
  $('ko').checked = true
  update()
}
const goals = {
  count: 'Most matches',
  balanced: 'Fewer moves',
  stage: 'Big stages',
  easy: 'Less travel',
}
const checked = (id) =>
  [...document.querySelectorAll('#' + id + ' :checked')].map((x) => x.value)
const customMode = () => profile.mode !== 'euro'
const airport = (c) => places[city(c)][0]
const station = (c, b) =>
  city(c) !== 'London'
    ? places[city(c)][1]
    : { Cardiff: 'PAD', Newcastle: 'KGX' }[city(b)] || 'EUS'
function build(path) {
  const result = []
  const add = (kind, label, cost, a = '', b = '', start = '', end = '') => {
    const key = JSON.stringify([kind, label, a, b, start, end])
    const override = overrides.get(key)
    result.push({
      kind,
      label,
      a,
      b,
      start,
      end,
      key,
      cost: override?.cost ?? cost,
      source: override?.source || 'Estimate',
      base: cost,
    })
  }
  const first = path[0],
    last = path[path.length - 1],
    home = profile.airport
  const allowance = num('flights') / fx / 2
  add(
    'flight',
    'Outbound',
    allowance,
    home,
    airport(bed(first)),
    plus(first.day, -1),
  )
  add(
    'flight',
    'Return',
    allowance,
    airport(bed(last)),
    home,
    plus(last.day, last.n),
  )
  for (let i = 0; i < path.length; i++) {
    const g = path[i],
      prev = path[i - 1],
      town = city(g.c)
    const baseCity = homeTown(g)
    function ride(a, b, label) {
      if (city(a) === city(b)) return
      const v = move(a, b)[1],
        text = label + city(a) + ' → ' + city(b)
      if ([a, b].includes('Dublin'))
        add('flight', text, v, airport(a), airport(b), g.day)
      else add('rail', text, v, station(a, b), station(b, a), g.day)
    }
    if (prev) ride(bed(prev), bed(g), '')
    if (away(g)) {
      ride(bed(g), g.c, 'Day trip · ')
      ride(g.c, bed(g), 'Return · ')
    }
    if (!prev || homeTown(prev) !== baseCity) {
      let end = i
      while (end + 1 < path.length && homeTown(path[end + 1]) === baseCity)
        end++
      const checkout = plus(path[end].day, path[end].n)
      add(
        'hotel',
        baseCity +
          ' · ' +
          diff(g.day, checkout) +
          (diff(g.day, checkout) === 1 ? ' night' : ' nights'),
        nightRate(bed(g)) * diff(g.day, checkout),
        baseCity + (baseCity === 'Dublin' ? ', Ireland' : ', UK'),
        '',
        g.day,
        checkout,
      )
    }
    if (!g.custom || g.fee)
      add(
        'ticket',
        title(g) + ' · ' + town,
        g.custom ? g.fee : ticket[g.k],
        '',
        '',
        g.day,
      )
  }
  add(
    'daily',
    'Meals & local travel',
    (path.reduce((s, g) => s + g.n, 0) * num('daily')) / fx,
  )
  add('extra', 'Visa & other fixed costs', num('extra') / fx)
  for (const g of path) {
    const town = city(g.c)
    for (let i = 0; i < g.n; i++) {
      const d = plus(g.day, i),
        town = dayTown(g, i)
      for (const p of visits.get(d + town) || []) {
        const ix = towns.indexOf(town) * 3 + places[town].indexOf(p) - 2
        add('sightseeing', p, admission[ix] || 0, town, '', d)
      }
    }
  }
  return result
}
function total(rows) {
  return rows.reduce((s, r) => s + r.cost, 0)
}
function issue(text) {
  toggleSettings(true)
  $('output').innerHTML =
    '<div class="warn" role="alert">' + esc(text) + '</div>'
}
$('add').onclick = () => {
  const d = val('arrival'),
    n = num('nights'),
    event = profile.mode === 'event'
  if (custom.reduce((x, g) => x + g.n, 0) + n > 60)
    return issue('A custom trip can include up to 60 nights.')
  if (
    !d ||
    !Number.isInteger(n) ||
    n < 1 ||
    n > 31 ||
    d < '1900-01-01' ||
    d > '9998-12-31'
  )
    return issue('Choose a date and 1 to 31 nights.')
  if (
    event &&
    (!val('eventName').trim() ||
      !val('when') ||
      val('when').slice(0, 10) < d ||
      val('when').slice(0, 10) >= plus(d, n) ||
      !val('admission') ||
      !$('admission').checkValidity())
  )
    return issue(
      'Add an event name, non-negative price and time within this stay.',
    )
  if (
    custom.length &&
    d !== plus(custom[custom.length - 1].day, custom[custom.length - 1].n)
  )
    return issue('Start the next stay on the previous checkout date.')
  const c = venues.find((x) => city(x) === val('town'))
  custom.push({
    day: d,
    c,
    n,
    custom: true,
    f: event ? val('eventName') : 'City break',
    when: event ? val('when') : '',
    fee: event ? num('admission') / fx : 0,
  })
  $('arrival').value = plus(d, n)
  $('eventName').value = ''
  $('when').value = ''
  $('admission').value = 0
  update()
}
function removeLast() {
  const x = custom.pop()
  $('arrival').value = x.day
  update()
}
function roomText() {
  const rooms = Math.ceil(style.party / num('sharing'))
  return (
    rooms +
    ' room' +
    (rooms === 1 ? '' : 's') +
    ' for ' +
    style.party +
    ' guest' +
    (style.party === 1 ? '' : 's') +
    '.'
  )
}
function update() {
  if (!$('guests').checkValidity())
    return issue('Choose a whole number of guests from 1 to 20.')
  if (log.some((x) => x.who >= num('guests'))) {
    $('guests').value = style.party
    moves.push(
      'Remove payments for the departing guest in More > Split costs before reducing the group.',
    )
  }
  style.party = num('guests')
  $('party').value = style.party
  $('roomInfo').textContent = roomText() + ' Budget is per guest.'
  if ($('pending')) $('pending').hidden = true
  draw = {}
  $('saved').innerHTML = custom.length
    ? `<p>${custom.length} stops · next arrival ${pretty(plus(custom[custom.length - 1].day, custom[custom.length - 1].n))}</p><button onclick="removeLast()">Remove last</button>`
    : ''
  $('undo').innerHTML = skips.length
    ? `<button onclick="skips.pop();update()">Undo skip (${skips.length})</button> <button onclick="skips=[];update()">Restore all</button>`
    : ''
  if (
    [
      'limit',
      'daily',
      'extra',
      'flights',
      ...towns.map((t) => 'night' + t),
    ].some((x) => !val(x) || !$(x).checkValidity())
  )
    return issue('Check your budget and allowances.')
  if (customMode()) {
    if (!custom.length)
      return issue(
        'Choose a destination and arrival date, then select Add stop. Add another stay on your checkout date for a multi-city trip.',
      )
    plans = { count: custom }
  } else {
    if (
      ['start', 'end', 'days'].some((x) => !val(x) || !$(x).checkValidity()) ||
      val('end') < val('start')
    )
      return issue('Check the match date range and maximum days.')
    const vs = checked('venues'),
      ks = checked('stages')
    const available = games.filter(
      (g) =>
        !skips.includes(g.id) &&
        vs.includes(g.c) &&
        ks.includes(g.k) &&
        g.day >= val('start') &&
        g.day <= val('end'),
    )
    plans = Object.fromEntries(
      Object.keys(goals).map((k) => [k, solve(available, k)]),
    )
    if (!plans.count.length)
      return issue(
        'No itinerary fits. Increase the budget or days, unlock your base, reduce minimum rest, relax the filters, or clear timing edits with Reset.',
      )
  }
  render()
}
function selectGoal(k) {
  goal = k
  draw = {}
  render()
}
function switchTab(k) {
  tab = k
  render()
  $('tabs')?.scrollIntoView({ block: 'start' })
}
function render() {
  if (mapView) {
    mapView.remove()
    mapView = null
  }
  const path = (current = plans[goal]),
    euro = !customMode()
  personalise()
  relocate()
  items = build(path)
  if (!customMode() && total(items) > num('limit') / fx + 1e-7) {
    issue(
      'Saved price edits or visits exceed this budget. Raise the limit or clear extras to continue.',
    )
    $('output').insertAdjacentHTML(
      'beforeend',
      '<button onclick="visits.clear();overrides.clear();update()">Clear visits and price edits</button>',
    )
    return
  }

  const tabs = [
    'Overview',
    'Itinerary',
    'Explore',
    'Route',
    'Map',
    'Hotels',
    'Food',
    'Prices',
    'Group',
    'Calendar',
    'Companion',
    ...(euro ? ['Ballot'] : []),
    'Method',
  ]
  $('output').innerHTML = dashboardShell(path, tabs)
  ;({
    Overview: overview,
    Method: method,
    Route: route,
    Map: mapTab,
    Hotels: stays,
    Food: diningTab,
    Group: friends,
    Calendar: calendarTab,
    Companion: assistantTab,
    Explore: explore,
    Itinerary: itinerary,
    Prices: prices,
    Ballot: ballot,
  })[tab](path)
}
const maps = (q) =>
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q)
