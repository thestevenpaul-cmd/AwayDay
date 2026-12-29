// Generate selectable text locally. Never send the plan or uploaded data to a server.
function report() {
  const doc = new window.jspdf.jsPDF({
    unit: 'pt',
    format: 'a4',
    compress: true,
    putOnlyUsedFonts: true,
  })
  doc.addFileToVFS('OpenSans.ttf', 'FONT_PAYLOAD')
  doc.addFont('OpenSans.ttf', 'OpenSans', 'normal')
  doc.setProperties({
    title: 'AwayDay | Travel itinerary',
    author: 'Steven Paul Kavalippadan',
    creator: 'AwayDay 1.0',
    subject: 'Personal itinerary generated with AwayDay',
  })
  const dark = '#103b40',
    ink = '#122e34',
    teal = '#126657',
    fog = '#ecf4ef',
    muted = '#496269',
    lime = '#d0fa85'
  const pack = allDays(current),
    last = current[current.length - 1],
    checkout = plus(last.day, last.n)
  const price = (v) =>
    currency +
    ' ' +
    rounded(v * fx).toLocaleString('en-GB', { maximumFractionDigits: 2 })
  const text = (s, x, y, size = 11, c = ink, bold = false, align = 'left') => {
    doc
      .setFont(bold ? 'helvetica' : 'OpenSans', bold ? 'bold' : 'normal')
      .setFontSize(size)
      .setTextColor(c)
    doc.text(String(s), x, y, { align })
  }
  function lines(s, w, size) {
    doc.setFont('OpenSans', 'normal').setFontSize(size)
    return doc.splitTextToSize(String(s), w)
  }
  const rect = (x, y, w, h, c) => doc.setFillColor(c).rect(x, y, w, h, 'F')
  let y = 0
  function page(name, heading, first = false) {
    if (!first) doc.addPage()
    rect(0, 0, 596, 57, dark)
    text('AwayDay', 38, 36, 21, '#ffffff', true)
    text(name.toUpperCase(), 555, 34, 10, lime, true, 'right')
    text(heading, 39, 108, 26, dark, true)
    y = 135
  }
  function row(left, label, amount = '', bg = '#ffffff', leftWidth = 115) {
    const desc = lines(label, amount ? 270 : 494 - leftWidth, 10.5)
    const ht = Math.max(31, desc.length * 15 + 14)
    if (y + ht > 784) page('Travel plan', 'Continued')
    rect(39, y, 517, ht, bg)
    text(left, 49, y + 19, 9.5, teal, true)
    desc.forEach((line, i) =>
      text(line, 49 + leftWidth, y + 19 + i * 15, 10.5, ink),
    )
    if (amount) text(amount, 545, y + 19, 9.5, ink, false, 'right')
    y += ht
  }
  function para(s, color = muted) {
    const v = lines(s, 507, 10.5)
    if (y + v.length * 15 > 787) page('Notes', 'Continued')
    v.forEach((line) => {
      text(line, 40, y, 10.5, color)
      y += 15
    })
    y += 9
  }
  const first = pack[0],
    cost = total(items),
    left = num('limit') / fx - cost
  page(
    'Personal travel guide',
    first.home +
      (first.home !== homeTown(last)
        ? ' to ' + homeTown(last)
        : ' & surroundings'),
    true,
  )
  text(
    pretty(first.day) +
      '  —  ' +
      pretty(checkout) +
      '     /     ' +
      profile.airport +
      '     /     ' +
      style.party +
      (style.party === 1 ? ' traveller' : ' travellers'),
    40,
    134,
    12,
    muted,
  )
  rect(39, 158, 517, 104, dark)
  text('ESTIMATED COST PER PERSON', 54, 184, 9, lime, true)
  text(price(cost), 54, 218, 17, '#ffffff', true)
  text('GROUP ESTIMATE', 315, 184, 9, lime, true)
  text(price(groupCost()), 315, 218, 17, '#ffffff', true)
  text(
    price(Math.abs(left)) +
      (left < 0 ? ' over budget' : ' remaining') +
      ' per person',
    54,
    244,
    10,
    '#ffffff',
  )
  text(
    pack.length +
      ' nights  /  ' +
      cityList().length +
      ' cities  /  ' +
      pack.reduce((n, d) => n + d.used.length, 0) +
      ' visits',
    315,
    244,
    10,
    '#ffffff',
  )
  text(roomText(), 40, 274, 10, dark)
  text('Budget breakdown', 40, 306, 17, dark, true)
  y = 322
  totalByCategory().forEach(([k, v], i) =>
    row(two(i + 1), categories[k], price(v), i % 2 ? '#ffffff' : fog, 55),
  )
  y += 32
  para(
    'Start in ' +
      first.home +
      '. Check out in ' +
      homeTown(last) +
      ' on ' +
      pretty(checkout) +
      '. The plan assumes one night after each final activity day. Airport transfers and extra nights need separate checks.',
  )
  para(
    'Planning estimate only. 1 GBP = ' +
      fx +
      ' ' +
      currency +
      '. Check transport, attraction hours and ticket availability before booking. Match times other than the final are scenarios.',
  )
  const conflicts = pack.filter((d) => d.problems.length).length
  para(
    conflicts
      ? conflicts +
          ' day(s) need review. Read the timing warnings in the schedule. Unscheduled selections remain in the total.'
      : 'No timing conflicts detected with your current settings.',
    conflicts ? '#9d4017' : teal,
  )
  const exit = last.custom ? null : departure(last)
  if (exit)
    para(
      exit.label +
        ' / ' +
        clock(exit.a) +
        ' to ' +
        clock(exit.b) +
        ' / Total transfers: ' +
        (transfers(current) / 60).toFixed(1) +
        ' h',
      teal,
    )
  pack.forEach((d, i) => {
    page(
      'Daily schedule  /  ' + pretty(d.day),
      'Day ' + two(i + 1) + '   /   ' + d.town,
    )
    para(
      'Base • ' +
        spot(d.home).name +
        '     /     ' +
        d.travel +
        ' minutes of local travel',
    )
    if (d.match) para(stadiumOf(d.g.c) + '  /  ' + timing(d.g), teal)
    for (const p of d.problems) para('Review • ' + p, '#984217')
    for (const r of d.rows) {
      const duration = clock(r.a) + ' – ' + clock(r.b)
      row(
        duration.replace(/–/g, '-'),
        r.label.replace(/→/g, ' to '),
        '',
        r.visit ? '#e0f1d6' : r.from ? fog : '#f7f8f6',
        124,
      )
      y += 3
    }
    y += 24
    if (y < 595) {
      const ix = d.used.length ? d.used[0].ix : photoIndex(d.town)
      const photo = photos[ix],
        img = doc.getImageProperties(photo.src)
      const h = Math.min(105, (154 * img.height) / img.width),
        w = (h * img.width) / img.height
      rect(39, y, 517, 134, fog)
      doc.addImage(photo.src, 'JPEG', 49, y + 12, w, h, 'p' + ix)
      text('CITY SPOTLIGHT', 216, y + 26, 9, teal, true)
      text(places[d.town][(ix % 3) + 2], 216, y + 49, 12, dark)
      text(
        d.used.length ? 'Scheduled visit' : 'Local landmark · optional',
        216,
        y + 68,
        10,
        muted,
      )
      const rights =
        photo.by.replace(
          '瑞丽江的河水',
          'Wikimedia Commons contributor (see credit link)',
        ) +
        ' / ' +
        photo.lic.replace(/<[^>]+>/g, '')
      lines(rights, 305, 8).forEach((line, j) =>
        text(line, 216, y + 89 + j * 11, 8, muted),
      )
      text('View photo credits and licence', 216, y + 119, 8, teal)
      doc.link(215, y + 105, 175, 18, { url: photo.url })
      y += 158
    }
    if (meals[d.town])
      para('Food shortlist • ' + meals[d.town] + '  /  Confirm menu and hours.')
    if (i === pack.length - 1)
      para(
        'Next morning • Check out on ' +
          pretty(checkout) +
          '. Allow time to reach your departure point.',
      )
    else
      para('Next day • ' + pretty(pack[i + 1].day) + ' in ' + pack[i + 1].town)
  })
  page('Cost details', 'Itemised plan')
  para(
    'Per person, including selected attractions. Individual estimates are rounded for display.',
  )
  items.forEach((r, i) =>
    row(
      r.start ? pretty(r.start) : 'Whole trip',
      r.label.replace(/→/g, ' to ') +
        (r.a && r.b ? ' · ' + r.a + ' to ' + r.b : '') +
        (r.source === 'Estimate' ? '' : ' · edited'),
      price(r.cost),
      i % 2 ? '#ffffff' : fog,
      86,
    ),
  )
  row('TOTAL', 'Per person', price(cost), '#e0f1d6', 86)
  if (log.length) {
    page('Shared spending', 'Payments made')
    para(
      'Separate from the estimates. Each recorded payment is shared equally.',
    )
    log.forEach((r, i) =>
      row(
        'Traveller ' + (r.who + 1),
        r.what,
        price(r.cents / (100 * fx)),
        i % 2 ? '#ffffff' : fog,
      ),
    )
  }
  const n = doc.getNumberOfPages()
  for (let i = 1; i <= n; i++) {
    doc.setPage(i)
    rect(39, 802, 517, 1, '#ccdfd6')
    text(
      'AwayDay by Steven Paul Kavalippadan     /     LOCAL TIMES     /     PROVISIONAL PLAN',
      39,
      821,
      8,
      muted,
      true,
    )
    text(i + '  /  ' + n, 555, 821, 9, muted, true, 'right')
  }
  return doc
}
async function downloadPDF() {
  const button = $('download')
  button.disabled = true
  button.textContent = 'Preparing PDF…'
  await new Promise((resolve) => setTimeout(resolve, 20))
  try {
    report().save('AwayDay-' + current[0].day + '.pdf')
  } catch (err) {
    $('saveNote').textContent =
      'PDF export failed. Use Print schedule to save a copy.'
    console.error(err)
  } finally {
    button.disabled = false
    button.textContent = '↓ PDF itinerary'
  }
}
