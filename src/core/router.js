import { byId, themeOf } from './registry.js'
import { themes } from '../atlas/layout.js'

// A drawer is a single history entry, even when the student follows a proof to another field.
export function setSection(section, explicitLab = false) {
  const [id] = location.hash.split('/')
  if (!byId.has(id.slice(1))) return
  const next = id + (section && (section !== 'lab' || explicitLab) ? '/' + section : '')
  if (location.hash !== next) history.replaceState(history.state, '', next)
}
export function startRouter(onRoute) {
  let current, pending
  const root = location.pathname + location.search
  const mapUrl = (page) => (page === 'home' ? root : '#map/' + page)
  function route(link) {
    const [id, section] = location.hash.slice(1).split('/')
    current = byId.get(id)
    const page = id === 'map' && Object.hasOwn(themes, section) ? section : 'home'
    onRoute(current, section, link, current ? null : page, history.state?.overviewBranch)
    if (!current && pending) {
      const dest = pending
      pending = null
      if (dest !== page) browse(dest)
    }
  }
  function close() {
    if (!current) return
    if (history.state?.atlas) history.back()
    else {
      history.replaceState(null, '', mapUrl(themeOf(current.id)))
      route()
    }
  }
  function browse(page) {
    if (current) {
      pending = page
      close()
      return
    }
    const inside = location.hash.startsWith('#map/')
    if (page === 'home' && history.state?.fromHome) {
      history.back()
      return
    }
    if (page === 'home' || inside)
      history.replaceState(page === 'home' ? null : history.state, '', mapUrl(page))
    else history.pushState({ fromHome: true }, '', mapUrl(page))
    route()
  }
  document.querySelector('#close').onclick = close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current && !document.querySelector('dialog[open]')) {
      e.preventDefault()
      close()
    }
  })
  document.addEventListener('change', (e) => {
    if (e.target.id === 'field') {
      const page = e.target.value
      e.target.value = e.target.closest('main').dataset.theme
      browse(page)
    }
  })
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a')
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    if (a.dataset.map) {
      e.preventDefault()
      browse(a.dataset.map)
      return
    }
    if (!byId.has(a.hash.slice(1).split('/')[0])) return
    e.preventDefault()
    if (current) history.replaceState(history.state, '', a.hash)
    else {
      const overviewBranch = a.dataset.overviewBranch
      const overview = overviewBranch ? {
        overviewBranch,
        overviewConcept: a.hash.slice(1).split('/')[0],
        overviewTop: document.querySelector('#world').scrollTop,
      } : {}
      history.pushState({ atlas: true, ...overview }, '', a.hash)
    }
    route(a)
  })
  const id = location.hash.slice(1).split('/')[0]
  if (byId.has(id) && !history.state?.atlas) {
    const hash = location.hash
    history.replaceState(null, '', mapUrl(themeOf(id)))
    history.pushState({ atlas: true }, '', hash)
  }
  window.onhashchange = () => route()
  route()
}
