const coords = [
  [51.5056, -0.0753],
  [51.5128, -0.0835],
  [51.5138, -0.0983],
  [51.4823, -3.1812],
  [51.489, -3.189],
  [51.4858, -3.1773],
  [53.342, -6.267],
  [53.372, -6.273],
  [53.348, -6.248],
  [55.8568, -4.2462],
  [55.86217, -4.2334],
  [55.8602, -4.2526],
  [53.47861, -2.24139],
  [53.48528, -2.24472],
  [53.480321, -2.2487],
  [53.4003, -2.9927],
  [53.405, -2.995],
  [53.4031, -2.9956],
  [52.4803, -1.9036],
  [52.4777, -1.8941778],
  [52.47861, -1.91056],
  [54.9688, -1.6105],
  [54.9738, -1.6132],
  [54.985, -1.616],
]
const centres = {
  London: [51.508, -0.128],
  Cardiff: [51.48, -3.177],
  Dublin: [53.348, -6.26],
  Glasgow: [55.861, -4.25],
  Manchester: [53.48, -2.243],
  Liverpool: [53.406, -2.984],
  Birmingham: [52.479, -1.9],
  Newcastle: [54.972, -1.61],
}
const sites = [
  'https://www.towerbridge.org.uk/plan-your-visit',
  'https://leadenhallmarket.co.uk/wp-content/uploads/2021/07/Leadenhall-tour-circular-riverside.pdf#page=7',
  'https://www.stpauls.co.uk/visit',
  'https://www.cardiffcastle.com/visit/opening-times/',
  'https://bute-park.com/',
  'https://museum.wales/cardiff/visit/',
  'https://chesterbeatty.ie/visit/',
  'https://botanicgardens.ie/glasnevin/opening-hours/',
  'https://epicchq.com/contact/faqs/',
  null,
  null,
  null,
  'https://manchesterartgallery.org/faqs/',
  'https://manchestercathedral.org/',
  'https://library.manchester.ac.uk/rylands/visit/plan-your-visit/calendar/',
  null,
  null,
  'https://www.liverpoolmuseums.org.uk/museum-of-liverpool',
  'https://www.birminghammuseums.org.uk/birmingham-museum-and-art-gallery/visit',
  'https://www.bullring.co.uk/opening-hours',
  null,
  'https://www.newcastlecastle.co.uk/visit-us',
  null,
  null,
]
const preferences = new Map()
const pref = (key, k, fallback) =>
  preferences.has(key + k) ? preferences.get(key + k) : fallback
function adjust(key, k, value) {
  if (value === '') preferences.delete(key + k)
  else preferences.set(key + k, Number(value))
  const old = $('agenda' + key),
    y = old ? old.getBoundingClientRect().top : 0
  if (
    customMode() ||
    !['kick', 'length', 'pace', 'start', 'buffer'].includes(k)
  )
    render()
  else {
    const before = current.map((g) => g.id).join(',')
    update()
    if ($('tabs') && before !== current.map((g) => g.id).join(',')) {
      moves.push(
        'Match selection changed to fit the edited times. Review the updated route.',
      )
      render()
    }
  }
  if (old && $('agenda' + key))
    window.scrollBy(0, $('agenda' + key).getBoundingClientRect().top - y)
}
const two = (n) => String(n).padStart(2, '0')
const clock = (n) =>
  two(Math.floor(n / 60) % 24) +
  ':' +
  two(n % 60) +
  (n >= 1440 ? ' +1 day' : '')
const mins = (s) =>
  s ? Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5)) : ''
function windowFor(ix, d, key) {
  const dow = new Date(d + 'T12:00:00').getDay(),
    weekend = dow === 0 || dow === 6
  const winter = [11, 12, 1, 2, 3].includes(+d.slice(5, 7))
  // Minutes from local midnight. Outdoor visits use suggested daylight windows.
  const [open, close, duration, closed = false, last = close, outdoor = false] =
    [
      [570, 1080, 90, false, 1020],
      [540, 1140, 40, false, 1140, true],
      [dow === 3 ? 600 : 510, 990, 90, dow === 0, 960],
      [
        weekend ? 540 : 600,
        winter ? 1020 : 1080,
        100,
        false,
        winter ? 960 : 1020,
      ],
      [480, winter ? 960 : 1140, 60, false, 1140, true],
      [600, 960, 90, dow === 1],
      [
        dow === 0 ? 780 : 600,
        1020,
        75,
        (winter && dow === 1) || (d >= '2026-06-15' && d <= '2026-12-31'),
      ],
      [weekend ? 600 : 540, winter ? 990 : 1080, 75],
      [600, 1125, 105, false, 990],
      [540, 1170, 60, false, 1170, true],
      [480, winter ? 930 : 1080, 60, false, 1080, true],
      [480, 1170, 40, false, 1170, true],
      [600, 1020, 90, dow === 1],
      [dow === 0 ? 810 : 600, 960, 45],
      [600, 1020, 60, ![3, 4, 5, 6].includes(dow), 1000],
      [480, 1170, 75, false, 1170, true],
      [480, 1170, 40, false, 1170, true],
      [600, winter ? 960 : 1020, 90, dow === 1],
      [600, 1020, 90, dow === 1],
      [dow === 0 ? 690 : 600, dow === 0 ? 1020 : 1140, 75],
      [540, 1140, 30, false, 1140, true],
      [600, 1020, 90, winter && (dow === 2 || dow === 3), 960],
      [480, 1170, 30, false, 1170, true],
      [480, winter ? 960 : 1140, 60, false, 1140, true],
    ][ix]
  const get = (k, v) => pref(key, k + ix, v)
  return {
    ix,
    open: get('o', open),
    close: get('c', close),
    duration: get('v', duration),
    closed: get('x', +closed),
    last: get('l', last),
    outdoor,
  }
}
function leg(a, b, scale) {
  const km =
    Math.hypot(
      111 * (a[0] - b[0]),
      111 * Math.cos((a[0] * Math.PI) / 180) * (a[1] - b[1]),
    ) * 1.3
  const walk = km <= 1.7
  return {
    minutes: Math.ceil(((walk ? km * 14 + 4 : km * 3.5 + 16) * scale) / 5) * 5,
    mode: walk ? 'Walk' : 'Local transit',
  }
}
function schedule(g, i, prev, earliest = 0, probe = false, latest = Infinity) {
  const day = plus(g.day, i),
    town = dayTown(g, i),
    key = day + town
  const picks = Array.from(probe ? [] : visits.get(key) || [], (name) => {
    const ix = 3 * towns.indexOf(town) + places[town].indexOf(name) - 2
    return { ...windowFor(ix, day, key), name, pos: coords[ix] }
  })
  const match = !g.custom && !i,
    event = match || !!(g.when && g.when.startsWith(day))
  const start = Math.max(
      earliest,
      pref(
        key,
        'start',
        style.speed === 1 ? 540 : style.speed === 3 ? 450 : 480,
      ),
    ),
    scale = pref(key, 'pace', style.speed === 1 ? 1.25 : 1)
  const home = homeTown(g),
    commuting = match && away(g)
  const base = commuting
    ? { name: town + ' station', pos: centres[town] }
    : spot(town)
  const initial = []
  let cursor = start
  const append = (duration, label, from, to) => {
    if (duration)
      initial.push({ a: cursor, b: cursor + duration, label, from, to })
    cursor += duration
  }
  if (!i && prev && homeTown(prev) !== home) {
    const old = homeTown(prev)
    if (match) append(15 + access(old), 'Checkout & luggage · ' + old)
    append(
      minutesBetween(bed(prev), bed(g)),
      'Transfer · ' + old + ' → ' + home,
      spot(old).pos,
      spot(home).pos,
    )
    if (match)
      append(
        25 + access(home),
        'Drop bags at ' + spot(home).name + ' · confirm storage',
      )
  }
  if (commuting) {
    append(15 + access(home), 'Station access & buffer · ' + spot(home).name)
    append(
      minutesBetween(bed(g), g.c),
      'Train · ' + home + ' → ' + town + ' (est.)',
      spot(home).pos,
      centres[town],
    )
  }
  const transfer = cursor - start
  const rest = num('rest') * 60
  const previousEnd =
    prev && !i && !g.custom && diff(prev.day, g.day) === 1
      ? (prev.returnAt ?? schedule(prev, 0, null, 0, true).end)
      : 0
  const rested = !previousEnd || previousEnd + rest <= 1440 + start
  const kickoff = match
    ? g.k === 'Final'
      ? 1020
      : pref(key, 'kick', 840)
    : event
      ? mins(g.when.slice(11))
      : 0
  const buffer = pref(key, 'buffer', match ? 90 : 30)
  const finish =
    kickoff + pref(key, 'length', match ? (g.k === 'group' ? 120 : 180) : 120)
  const fixed = {
    name: match ? stadiumOf(g.c) : 'Event venue',
    pos: match ? DATA.venues[g.c] : centres[town],
    fixed: true,
  }
  let best = null
  function search(left, used, last, now, pending, rows, travel) {
    const back =
      last === base
        ? null
        : last.fixed && !match
          ? { minutes: 30, mode: 'Venue transfer' }
          : travelLeg(day, last.pos, base.pos, scale)
    const combined = travel + (back ? back.minutes : 0)
    const stationAt = now + (back?.minutes || 0)
    const endAt =
      stationAt +
      (commuting ? 15 + minutesBetween(g.c, bed(g)) + access(home) + 10 : 0)
    const cutoff = commuting ? stationAt + 15 <= 1380 : true
    const onTime = endAt <= latest
    if (
      rested &&
      cutoff &&
      onTime &&
      !pending &&
      (!best ||
        used.length > best.used.length ||
        (used.length === best.used.length &&
          (combined < best.travel ||
            (combined === best.travel &&
              now + (back ? back.minutes : 0) < best.end))))
    )
      best = {
        used,
        rows: back
          ? rows.concat({
              a: now,
              b: now + back.minutes,
              label: back.mode + ' · ' + last.name + ' → ' + base.name,
              from: last.pos,
              to: base.pos,
              custom: last.fixed && !match,
              walk: back.mode.endsWith('Walk'),
            })
          : rows,
        travel: combined,
        end: now + (back ? back.minutes : 0),
      }
    for (const p of pending ? [fixed, ...left] : left) {
      const t =
        (p.fixed && !match) || (last.fixed && !match)
          ? { minutes: 30, mode: 'Venue transfer' }
          : travelLeg(day, last.pos, p.pos, scale)
      const arrival = now + t.minutes
      const a = p.fixed ? kickoff - buffer : Math.max(arrival, p.open)
      if (
        p.fixed
          ? arrival > a
          : p.closed ||
            a > p.last ||
            a + p.duration > p.close ||
            a + p.duration > 1260
      )
        continue
      const next = rows.slice()
      if (a > arrival)
        next.push({
          a: now,
          b: a - t.minutes,
          label: 'Free time · ' + last.name,
        })
      next.push({
        a: a - t.minutes,
        b: a,
        label: t.mode + ' · ' + last.name + ' → ' + p.name,
        from: last.pos,
        to: p.pos,
        walk: t.mode.endsWith('Walk'),
        custom: !match && (last.fixed || p.fixed),
      })
      if (p.fixed) {
        next.push(
          {
            a,
            b: kickoff,
            label: match ? 'Stadium entry & security' : 'Event check-in',
          },
          {
            a: kickoff,
            b: finish,
            label: title(g) + (match ? ' · ' + fixed.name : ''),
          },
        )
        next.push({ a: finish, b: finish + 20, label: 'Exit & crowds' })
        search(left, used, p, finish + 20, false, next, travel + t.minutes)
      } else {
        next.push({ a, b: a + p.duration, label: p.name, visit: true })
        search(
          left.filter((q) => q !== p),
          used.concat(p),
          p,
          a + p.duration,
          pending,
          next,
          travel + t.minutes,
        )
      }
    }
  }
  search(picks, [], base, start + transfer, event, initial, 0)
  if (best && commuting) {
    const t = best.end,
      arrival = t + 15 + minutesBetween(g.c, bed(g))
    best.rows.push(
      { a: t, b: t + 15, label: 'Return connection buffer · ' + town },
      {
        a: t + 15,
        b: arrival,
        label: 'Return train · ' + town + ' → ' + home + ' (est.)',
        from: centres[town],
        to: spot(home).pos,
      },
      {
        a: arrival,
        b: arrival + 10 + access(home),
        label: 'Back to ' + spot(home).name,
      },
    )
    best.end = arrival + 10 + access(home)
  }
  const problems = []
  if (!best) {
    const delay =
      start +
      transfer +
      (match ? travelLeg(day, base.pos, fixed.pos, scale).minutes : 30) -
      (kickoff - buffer)
    problems.push(
      !rested
        ? 'Insufficient overnight rest.'
        : commuting && delay <= 0
          ? 'Return after 23:00 estimated cutoff.'
          : 'Start at least ' +
            delay +
            ' min earlier or arrive the night before. The event entry window cannot be reached.',
    )
    best = {
      used: [],
      rows: [
        {
          a: kickoff,
          b: finish,
          label: 'Fixed event · ' + title(g) + ' (arrival conflict)',
        },
      ],
      travel: 0,
    }
  }
  for (const p of picks)
    if (!best.used.includes(p))
      problems.push(
        p.name +
          ' · ' +
          (p.closed
            ? 'closed under the current hours'
            : p.duration > p.close - p.open
              ? 'visit exceeds opening window'
              : 'no space within entry, travel and event times') +
          '.',
      )
  const ready = Math.max(start + transfer, best.end || finish + 20)
  if (
    ready < 1080 &&
    latest >= 1080 &&
    !commuting &&
    (!g.b || !event || finish < 1080)
  )
    best.rows.push({
      a: ready,
      b: 1080,
      label:
        'Free time · ' +
        (meals[town] ? 'meal idea at ' + meals[town] : 'meals or exploring'),
    })
  return {
    ...best,
    home,
    day,
    town,
    key,
    picks,
    match,
    event,
    kickoff,
    buffer,
    start,
    scale,
    problems,
    g,
    finish,
  }
}
function allDays(path) {
  let earliest = 0
  const out = []
  path.forEach((g, j) => {
    for (let i = 0; i < g.n; i++) {
      const next = path[j + 1]
      const nextStart = next
        ? pref(
            next.day + city(next.c),
            'start',
            style.speed === 1 ? 540 : style.speed === 3 ? 450 : 480,
          )
        : 0
      const latest =
        !g.custom && next && i === g.n - 1
          ? 1440 + nextStart - num('rest') * 60
          : Infinity
      const d = schedule(g, i, path[j - 1], earliest, false, latest)
      out.push(d)
      earliest = Math.max(
        0,
        ...d.rows.map((r) => r.b - 1440 + (g.custom ? 0 : num('rest') * 60)),
      )
    }
  })
  return out
}
