const root = document.documentElement
const buttons = document.querySelectorAll('[data-set]')
const mark = () => buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.set === root.dataset.lang))
buttons.forEach(b => b.onclick = () => {
  root.dataset.lang = b.dataset.set
  root.lang = b.lang
  try { localStorage.lang = b.dataset.set } catch {}
  mark()
})
mark()
// The app can't be installed on an iPhone, so say so instead of offering a file that won't open.
if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
  document.querySelector('.iphone').hidden = false
  document.querySelectorAll('[data-apk]').forEach(a => a.hidden = true)
  document.querySelector('.get').hidden = true
}
// The old website kept a copy of itself on visitors' phones. Remove it.
navigator.serviceWorker?.getRegistrations().then(all => all.forEach(r => r.unregister())).catch(() => {})
