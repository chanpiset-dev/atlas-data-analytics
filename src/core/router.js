import { byId } from './registry.js'
// One history entry per open drawer. Keep the shareable section in sync.
export function setSection(section) {
  const [id] = location.hash.split('/')
  if (!byId.has(id.slice(1))) return
  const next = id + (section && section !== 'lab' ? '/' + section : '')
  if (location.hash !== next) history.replaceState(history.state, '', next)
}
export function startRouter(onRoute) {
  let current
  function route(link) {
    current = byId.get(location.hash.slice(1).split('/')[0])
    onRoute(current, location.hash.split('/')[1], link)
  }
  function closePanel() {
    if (!current) return
    if (history.state?.atlas) history.back()
    else {
      history.replaceState(null, '', location.pathname + location.search)
      route()
    }
  }
  document.querySelector('#close').onclick = closePanel
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current && !document.querySelector('#gloss').open) {
      e.preventDefault()
      closePanel()
    }
  })
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a')
    if (
      !a ||
      !byId.has(a.hash.slice(1).split('/')[0]) ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey
    )
      return
    e.preventDefault()
    if (current) history.replaceState(history.state, '', a.hash)
    else history.pushState({ atlas: true }, '', a.hash)
    route(a)
  })
  if (byId.has(location.hash.slice(1).split('/')[0]) && !history.state?.atlas) {
    const hash = location.hash
    history.replaceState(null, '', location.pathname + location.search)
    history.pushState({ atlas: true }, '', hash)
  }
  window.onhashchange = () => route()
  route()
}
