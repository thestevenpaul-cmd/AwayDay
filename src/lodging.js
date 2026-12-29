// Fixtures and beds use venue keys. The two London stadiums share one hotel market.
const bed = (g) => g.b || g.c
const homeTown = (g) => city(bed(g))
const dayTown = (g, i) => (i ? homeTown(g) : city(g.c))
const away = (g) => city(g.c) !== homeTown(g)
const changes = (path, key = homeTown) =>
  path.filter((g, i) => i && key(g) !== key(path[i - 1])).length
const minutesBetween = (a, b) =>
  city(a) === city(b) ? 0 : Math.ceil(move(a, b)[0] * 12) * 5
const nightRate = (c) =>
  (num('night' + city(c)) / fx) * (Math.ceil(style.party / num('sharing')) / style.party)
const spot = (t) => bases[t] || { name: t + ' centre', pos: centres[t] }
const access = (t) => (bases[t] ? leg(bases[t].pos, centres[t], 1).minutes : 0)
const airportMinutes = {
  London: 65,
  Cardiff: 50,
  Dublin: 45,
  Glasgow: 40,
  Manchester: 35,
  Liverpool: 50,
  Birmingham: 35,
  Newcastle: 40,
}
function departure(g) {
  const town = homeTown(g),
    duration = airportMinutes[town] + access(town)
  const a = Math.max(540, (g.returnAt || 0) + num('rest') * 60 - 1440 * g.n)
  return {
    a,
    b: a + duration,
    label: 'Airport link · ' + town + ' → ' + airport(bed(g)) + ' (estimate)',
    town,
    day: plus(g.day, g.n),
  }
}
function checkout(path) {
  const g = path.at(-1)
  return g.custom ? null : departure(g)
}
function optionsFor(g) {
  if (g.custom) return [g]
  return venues
    .filter(
      (b) =>
        (b === g.c ||
          (city(b) !== city(g.c) &&
            ![b, g.c].includes('Dublin') &&
            minutesBetween(b, g.c) <= num('commute') &&
            minutesBetween(g.c, b) <= num('commute'))) &&
        (!val('lockCity') || city(b) === val('lockCity')),
    )
    .map((b) => ({ ...g, b, n: 1 }))
}
function transition(a, g) {
  const days = a ? diff(a.day, g.day) : 0
  const change = !!a && homeTown(a) !== homeTown(g)
  const trip = change ? move(bed(a), bed(g)) : [0, 0]
  const out = away(g) ? move(bed(g), g.c) : [0, 0],
    back = away(g) ? move(g.c, bed(g)) : [0, 0]
  return {
    change,
    fare: trip[1] + out[1] + back[1],
    minutes:
      (change ? minutesBetween(bed(a), bed(g)) : 0) +
      minutesBetween(bed(g), g.c) +
      minutesBetween(g.c, bed(g)),
    extra:
      (a ? (days - 1) * nightRate(bed(a)) : 0) +
      nightRate(bed(g)) +
      trip[1] +
      out[1] +
      back[1],
  }
}
function transfers(path) {
  return (
    path.reduce((n, g, i) => n + transition(path[i - 1], g).minutes, 0) +
    (checkout(path) ? checkout(path).b - checkout(path).a : 0)
  )
}
function arrivalTest(g, a) {
  if (
    a &&
    diff(a.day, g.day) > 1 &&
    (a.returnAt || 0) + num('rest') * 60 > 2880
  )
    return false
  const d = schedule(g, 0, a, 0, true)
  if (d.problems.length) return false
  g.returnAt = d.end
  return true
}
function transferScore(path, mode) {
  const t = transfers(path) / 60,
    n = changes(path)
  return mode === 'budget'
    ? 0
    : mode === 'comfort'
      ? n * 1000 + t
      : n * 25 + t * 5
}
// For fixed fixtures retain non-dominated cost, time and move combinations per bed.
// Only explicit visits and price edits constrain hotel comparison. Automatic
// suggestions are added or trimmed by personalise() after selecting a route.
function committedCost(path) {
  return total(build(path).filter(r =>
    r.kind !== 'sightseeing' || overrides.has(r.key) ||
    !automatic.has(JSON.stringify([r.start + r.a, r.label]))
  ))
}
function hotelChanges(path) {
  const count = changes(path)
  return count + ' hotel change' + (count === 1 ? '' : 's')
}
function alternatives(path) {
  let states = [{ path: [], cost: 0, time: 0, n: 0 }]
  for (const f of path) {
    const next = []
    for (const opt of optionsFor(f)) {
      const group = []
      for (const s of states) {
        const g = { ...opt, n: f.n },
          a = s.path.at(-1)
        if (!arrivalTest(g, a)) continue
        const e = transition(a, g)
        const x = {
          cost: s.cost + e.extra,
          time: s.time + e.minutes,
          n: s.n + Number(e.change),
          path: [...s.path, g],
        }
        if (
          !overrides.size &&
          group.some((y) => y.cost <= x.cost && y.time <= x.time && y.n <= x.n)
        )
          continue
        group.push(x)
      }
      next.push(...group)
    }
    states = next
  }
  const feasible = states
    .map((s) => ({
      ...s,
      price: baseline(s.path),
      actual: committedCost(s.path),
    }))
    .filter((s) => s.price <= num('limit') / fx + 1e-7)
  if (!feasible.length) return {}
  const under = feasible.filter((s) => s.actual <= num('limit') / fx + 1e-7)
  const pool = under.length ? under : feasible
  const value = (s) => (under.length ? s.actual : s.price)
  const cheapest = pool
    .slice()
    .sort(
      (a, b) =>
        value(a) - value(b) ||
        a.n - b.n ||
        transfers(a.path) - transfers(b.path),
    )[0]
  const balanced = pool
    .filter(
      (s) =>
        value(s) <= value(cheapest) + Math.max(15, 0.05 * cheapest.cost) + 1e-7,
    )
    .sort(
      (a, b) =>
        value(a) +
        transferScore(a.path, 'balanced') -
        value(b) -
        transferScore(b.path, 'balanced'),
    )[0]
  const comfort = pool.sort(
    (a, b) =>
      a.n - b.n || transfers(a.path) - transfers(b.path) || value(a) - value(b),
  )[0]
  return {
    budget: cheapest.path,
    balanced: balanced.path,
    comfort: comfort.path,
  }
}
const preferencesLabels = {
  budget: 'Lowest cost',
  balanced: 'Balanced',
  comfort: 'Fewest moves',
}
function stayNote(p) {
  const saved = changes(p, (g) => city(g.c)) - changes(p)
  const towns = [...new Set(p.filter(away).map(homeTown))]
  return towns.length
    ? 'Stay in ' +
        towns.join(' and ') +
        (saved > 0
          ? ' · ' + saved + ' fewer hotel change' + (saved === 1 ? '' : 's')
          : ' · return rail included')
    : ''
}
function compareBeds(p) {
  if (customMode()) return ''
  const choices = alternatives(p)
  const note = stayNote(p)
  const hopping = p.map((g) => ({ ...g, b: g.c }))
  const delta = baseline(p) - baseline(hopping)
  const summary = note
    ? '<p>Compared with sleeping in each match city, the estimated hotel and transport cost is ' +
      (Math.abs(delta) < 0.005
        ? 'unchanged'
        : money(Math.abs(delta)) + (delta > 0 ? ' higher' : ' lower')) +
      ' per person, before price edits. The comparison ignores timing and locks.</p>'
    : ''

  return (
    (note ? '<p class="tag">' + note + '</p>' : '') +
    '<details class="box"><summary>Compare stays for these matches</summary>' +
    summary +
    Object.entries(choices)
      .map(
        ([k, x]) =>
          '<p><b>' +
          preferencesLabels[k] +
          '</b> · ' +
          money(committedCost(x)) +
          ' · ' +
          hotelChanges(x) +
          ' · ' +
          (transfers(x) / 60).toFixed(1) +
          ' h transfers<br>' +
          x
            .map(homeTown)
            .filter((t, i, a) => !i || a[i - 1] !== t)
            .join(' → ') +
          ' <button onclick="chooseBeds(\'' +
          k +
          '\')">Use</button></p>',
      )
      .join('') +
    '<small>Per person with matching price edits and manually chosen visits. Automatic suggestions are added only if they fit. Rest days follow the hotel city. Changing stays can change which visits apply. Check estimates before booking.</small></details>'
  )
}
function chooseBeds(k) {
  const p = alternatives(current)[k]
  if (!p) return
  $('stayMode').value = k
  plans[goal] = p
  render()
}
