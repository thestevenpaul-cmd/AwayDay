// Share a single decoded URL across repeated itinerary cards for the same sight.
const urls = new Map()
function imageSource(ix) {
  if (!urls.has(ix)) {
    const bytes = Uint8Array.from(atob(photos[ix].src.split(',')[1]), (c) =>
      c.charCodeAt(0),
    )
    urls.set(ix, URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })))
  }
  return urls.get(ix)
}
function toggleSettings(open = !$('settings').classList.contains('opened')) {
  $('settings').classList.toggle('opened', open)
  $('settingsToggle').setAttribute('aria-expanded', String(open))
  $('settingsToggle').textContent = open
    ? 'Close trip settings −'
    : 'Trip settings & filters +'
}
function readRecords() {
  const records = JSON.parse(localStorage.getItem('awayday.v4') || '{}')
  if (!records || typeof records !== 'object' || Array.isArray(records))
    return {}
  return Object.fromEntries(
    Object.entries(records).filter(
      ([k, a]) =>
        /^t\d+$/.test(k) &&
        a &&
        typeof a.name === 'string' &&
        a.controls &&
        a.profile &&
        a.style &&
        Array.isArray(a.checks) &&
        Array.isArray(a.custom) &&
        Array.isArray(a.visits) &&
        Array.isArray(a.log),
    ),
  )
}
$('settings').addEventListener('input', (e) => {
  if (e.target.closest('#other')) return
  if ($('pending')) $('pending').hidden = false
})
$('settings').addEventListener('change', (e) => {
  if (e.target.closest('#other')) return
  update()
})
$('sample').onclick = () => {
  if (!num('party') || !$('party').checkValidity())
    return ($('quizNote').textContent = 'Choose 1 to 20 travellers.')
  $('demo').click()
}
document.querySelector('.poster').style.backgroundImage =
  'linear-gradient(175deg,rgba(6,38,43,.64),rgba(5,29,35,.39) 25%,rgba(6,36,42,.87) 70%,#092f35), url(' +
  photos[0].src +
  ')'
showLibrary()
$('feedback').hidden = true
