import { byId } from './registry.js'
export function startRouter(onRoute) {
  let current
  function route() {
    current = byId.get(location.hash.slice(1).split('/')[0])
    onRoute(current, location.hash.split('/')[1])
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
    route()
  })
  if (byId.has(location.hash.slice(1).split('/')[0]) && !history.state?.atlas) {
    const hash = location.hash
    history.replaceState(null, '', location.pathname + location.search)
    history.pushState({ atlas: true }, '', hash)
  }
  window.onhashchange = route
  route()
}
