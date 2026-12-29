const $ = (id) => document.getElementById(id),
  val = (id) => $(id).value,
  num = (id) => Number(val(id))
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const opts = (items) =>
  items.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')
const iso = (d) => d.toISOString().slice(0, 10),
  plus = (d, n) => iso(new Date(Date.parse(d) + 86400000 * n))
const diff = (a, b) => (Date.parse(b) - Date.parse(a)) / 86400000
const pretty = (d) =>
  new Date(d + 'T12:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
const city = (c) => c.split(' (')[0]
const rates = {
  GBP: 1,
  INR: 110,
  USD: 1.3,
  EUR: 1.17,
  AED: 4.8,
  CAD: 1.8,
  AUD: 2,
  JPY: 195,
  CHF: 1.1,
  SGD: 1.7,
  SAR: 4.87,
  QAR: 4.74,
  KWD: 0.4,
  NZD: 2.25,
  ZAR: 23,
  HKD: 10,
  BRL: 7.2,
  CNY: 9.3,
  MYR: 5.6,
  PKR: 360,
  BDT: 155,
  NOK: 13.6,
  SEK: 13,
  DKK: 8.7,
}
const origins = {
  IN: 'INR DEL BOM BLR IXE COK MAA HYD CCJ TRV',
  AE: 'AED DXB AUH SHJ',
  US: 'USD JFK LAX ORD ATL SFO EWR',
  GB: 'GBP LHR MAN BHX EDI',
  CA: 'CAD YYZ YVR',
  AU: 'AUD SYD MEL',
  IE: 'EUR DUB',
  FR: 'EUR CDG ORY',
  DE: 'EUR FRA MUC BER',
  ES: 'EUR MAD BCN',
  IT: 'EUR FCO MXP',
  PT: 'EUR LIS OPO',
  NL: 'EUR AMS',
  CH: 'CHF ZRH GVA',
  SG: 'SGD SIN',
  QA: 'QAR DOH',
  SA: 'SAR RUH JED',
  KW: 'KWD KWI',
  JP: 'JPY HND NRT',
  NZ: 'NZD AKL',
  ZA: 'ZAR JNB',
  HK: 'HKD HKG',
  BR: 'BRL GRU',
  CN: 'CNY PEK PVG',
  MY: 'MYR KUL',
  PK: 'PKR ISB KHI',
  BD: 'BDT DAC',
  NO: 'NOK OSL',
  SE: 'SEK ARN',
  DK: 'DKK CPH',
  BE: 'EUR BRU',
  AT: 'EUR VIE',
  TR: 'TRY IST',
  PL: 'PLN WAW',
  KR: 'KRW ICN',
  MX: 'MXN MEX',
  ID: 'IDR CGK',
  TH: 'THB BKK',
}
const places = {
  London: [
    'LHR',
    'EUS',
    'Tower Bridge',
    'Leadenhall Market',
    'St Paul’s Cathedral',
  ],
  Cardiff: [
    'CWL',
    'CDF',
    'Cardiff Castle',
    'Bute Park',
    'National Museum Cardiff',
  ],
  Dublin: [
    'DUB',
    '',
    'Chester Beatty',
    'National Botanic Gardens',
    'EPIC The Irish Emigration Museum',
  ],
  Glasgow: [
    'GLA',
    'GLC',
    'Merchant City',
    'Glasgow Necropolis',
    'Royal Exchange Square',
  ],
  Manchester: [
    'MAN',
    'MAN',
    'Manchester Art Gallery',
    'Manchester Cathedral',
    'John Rylands Library',
  ],
  Liverpool: [
    'LPL',
    'LIV',
    'Royal Albert Dock',
    'Pier Head',
    'Museum of Liverpool',
  ],
  Birmingham: [
    'BHX',
    'BHM',
    'Birmingham Museum and Art Gallery',
    'Bullring',
    'Symphony Hall',
  ],
  Newcastle: [
    'NCL',
    'NCL',
    'Newcastle Castle',
    'Grey’s Monument',
    'Exhibition Park',
  ],
}
const stadium = [
  'Wembley Stadium',
  'Tottenham Hotspur Stadium',
  'National Stadium of Wales',
  'Manchester City Stadium',
  'Everton Stadium',
  'Villa Park',
  'St James’ Park',
  'Hampden Park',
  'Dublin Arena',
]
const venues = Object.keys(DATA.venues),
  stadiumOf = (c) => stadium[venues.indexOf(c)]
// Confirmed finalists only. Map each team to its official group slot or an empty string while awaiting the draw.
const finals2028 = {}
const teams = Object.keys(finals2028).sort()
const stages = {
  group: 'Group stage',
  R16: 'Round of 16',
  QF: 'Quarter-final',
  SF: 'Semi-final',
  Final: 'Final',
}
const ticket = { group: 55, R16: 82, QF: 110, SF: 182, Final: 320 },
  odds = { group: 0.4, R16: 0.3, QF: 0.2, SF: 0.1, Final: 0.05 }
const hotel = (c) => (city(c) === 'London' ? 82 : c === 'Dublin' ? 64 : 55)
const games = DATA.games.map(([day, c, f], id) => ({
  day,
  c,
  f,
  id,
  k: f.includes('-') ? 'group' : f,
}))
$('lockCity').innerHTML += opts(Object.keys(places).map((t) => [t, t]))
const region = Intl.DisplayNames
  ? new Intl.DisplayNames(['en'], { type: 'region' })
  : { of: (x) => x }
$('country').innerHTML = opts([
  ['', 'Select your country'],
  ...DATA.countries
    .map((c) => [c, region.of(c)])
    .sort((a, b) => a[1].localeCompare(b[1])),
])
$('currency').innerHTML = opts(
  [
    ...new Set([
      ...Object.keys(rates),
      ...(Intl.supportedValuesOf ? Intl.supportedValuesOf('currency') : []),
    ]),
  ].map((x) => [x, x]),
)
$('team').innerHTML = opts([['', 'Neutral'], ...teams.map((t) => [t, t])])
$('town').innerHTML = opts(Object.keys(places).map((c) => [c, c]))
for (const [id, choices] of [
  ['venues', venues.map((c) => [c, c])],
  ['stages', Object.entries(stages)],
]) {
  $(id).innerHTML = choices
    .map(
      ([v, t]) =>
        `<label><input type="checkbox" value="${v}" checked> ${t}</label>`,
    )
    .join('')
}
let fx = 1,
  currency = 'GBP',
  profile,
  goal = 'count',
  tab = 'Overview',
  skips = [],
  plans,
  draw = {},
  custom = [],
  overrides = new Map(),
  visits = new Map(),
  current,
  items
const rounded = (n) => Math.round(n * 100) / 100,
  money = (n) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(rounded(n * fx))
function suggest() {
  const unit = val('currency')
  $('unit').textContent = '(' + unit + ')'
  $('fx').value = rates[unit] || ''
  $('fx').readOnly = unit === 'GBP'
  $('fxnote').textContent =
    unit === 'GBP'
      ? 'Base currency.'
      : rates[unit]
        ? 'Sample rate. Replace it with your preferred rate.'
        : 'Enter the exchange rate to continue.'
  $('budget').value = num('fx') ? Math.round(2500 * num('fx')) : ''
}
$('fx').oninput = () => {
  $('fxnote').textContent = 'Manual conversion rate.'
}
$('country').onchange = () => {
  const [unit, ...ports] = (origins[val('country')] || 'GBP').split(' ')
  $('airport').value = ports[0] || ''
  $('airports').innerHTML = opts(ports.map((x) => [x, x]))
  $('currency').value = unit
  $('airport').oninput()
  suggest()
}
$('airport').oninput = () => {
  $('port').textContent = val('airport').toUpperCase() || 'HOME'
}
$('currency').onchange = suggest
$('mode').onchange = () => {
  $('fan').hidden = val('mode') !== 'euro'
}
$('team').onchange = () => {
  $('scenario').textContent = !teams.length
    ? 'No EURO 2028 finalists confirmed as of 28 December 2026. Neutral gives all teams equal priority.'
    : val('team')
      ? finals2028[val('team')]
        ? 'Your team’s group matches will be prioritised.'
        : 'Awaiting the official draw. Planning as Neutral for now.'
      : 'All teams have equal priority.'
}
$('team').onchange()
suggest()
$('change').onclick = () => {
  step(false)
  $('budget').value = val('limit')
  $('home').hidden = false
  $('work').hidden = true
  $('change').hidden = true
}
$('createTrip').onclick = () => $('intro').onsubmit({ preventDefault() {} })
$('intro').onsubmit = (e) => {
  e.preventDefault()
  const error = $('feedback')
  error.hidden = true
  const missing = [
    ['country', !val('country'), 'Choose a departure country.'],
    [
      'airport',
      !/^[a-z]{3}$/i.test(val('airport')),
      'Enter a three-letter airport code such as DXB or IXE.',
    ],
    [
      'fx',
      !(num('fx') > 0) || num('fx') > 1e7 || !$('fx').checkValidity(),
      'Enter a positive exchange rate for 1 GBP.',
    ],
    [
      'budget',
      !(num('budget') > 0) || !$('budget').checkValidity(),
      'Enter a positive budget using numbers only.',
    ],
  ].find((x) => x[1])
  if (missing) {
    error.textContent = missing[2]
    error.hidden = false
    $(missing[0]).focus()
    return
  }
  try {
    e.preventDefault()

    fx = num('fx')
    currency = val('currency')
    profile = {
      airport: val('airport').toUpperCase(),
      country: region.of(val('country')),
      mode: val('mode'),
      team:
        val('mode') === 'euro' && finals2028[val('team')] ? val('team') : '',
      slot: finals2028[val('team')] || '',
    }
    $('home').hidden = true
    $('work').hidden = false
    $('change').hidden = false
    $('heading').textContent =
      profile.airport +
      ' · ' +
      profile.country +
      ' → ' +
      (profile.mode === 'euro' ? 'EURO 2028' : 'UK & Ireland')
    $('source').textContent = currency + ' · Offline estimates'
    $('football').hidden = profile.mode !== 'euro'
    $('other').hidden = !$('football').hidden
    $('eventBox').hidden = profile.mode !== 'event'
    $('minimum').hidden = !profile.team
    reset()
    window.scrollTo(0, 0)
  } catch (err) {
    $('change').onclick()
    error.textContent = 'Could not build the trip. ' + err.message
    error.hidden = false
    console.error(err)
  }
}
function reset() {
  $('ratesByCity').innerHTML = Object.keys(places)
    .map((t) => {
      const c = venues.find((v) => city(v) === t)
      return (
        '<label>' +
        t +
        ' (' +
        currency +
        ')<input type="number" min="0" max="1000000000" step="any" id="night' +
        t +
        '" value="' +
        rounded(hotel(c) * fx) +
        '"></label>'
      )
    })
    .join('')
  $('stayMode').value = val('stayIntro')
  $('lockCity').value = ''
  $('rest').value = 8
  $('commute').value = 60
  $('sharing').value = 1
  newProfile()
  $('limit').value = val('budget')
  $('daily').value = rounded(30 * fx)
  $('extra').value = 0
  $('flights').value = rounded(500 * fx)
  $('start').value = '2028-06-09'
  $('end').value = '2028-07-09'
  $('days').value = 10
  $('minGames').value = 0
  $('ko').checked = false
  document
    .querySelectorAll('aside details input[type=checkbox]')
    .forEach((x) => (x.checked = true))
  $('arrival').value = plus(iso(new Date()), 30)
  $('nights').value = 3
  $('admission').value = 0
  $('eventName').value = ''
  $('when').value = ''
  skips = []
  custom = []
  goal = 'count'
  tab = 'Overview'
  overrides.clear()
  visits.clear()
  preferences.clear()
  update()
}
$('reset').onclick = () => {
  if (confirm('Reset the current plan? Unsaved edits will be lost.')) reset()
}
$('apply').onclick = () => {
  update()
  if ($('tabs')) toggleSettings(false)
}
