import { fieldOrbit, spokes } from './constellation.js'
import { createUniverse } from './universe.js'
import { isOverviewBranch } from './overview-branches.js'
import { searchResults } from './search.js'
import { lessons, relations, themeOf } from '../core/registry.js'
import { mountLegend } from './legend.js'
import { themes, layout as positions } from './layout.js'
import { kinds } from '../../content/relations/forecasting.js'
const $ = (s) => document.querySelector(s)
export function mountMap() {
  const stars = $('canvas'),
    ctx = stars.getContext('2d')
  new ResizeObserver(() => {
    const w = (stars.width = stars.clientWidth * 2),
      h = (stars.height = stars.clientHeight * 2)
    let seed = 123
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < (w * h) / 2100; i++) {
      const x = random() * w,
        y = random() * h,
        r = random() ** 4 * 2 + 0.45
      ctx.fillStyle = 'rgba(190,216,255,' + (random() * 0.65 + 0.15) + ')'
      ctx.beginPath()
      ctx.arc(x, y, r, 0, 7)
      ctx.fill()
      if (i % 53 === 0) {
        ctx.fillRect(x - 6, y, 12, 1)
        ctx.fillRect(x, y - 6, 1, 12)
      }
    }
  }).observe(stars)
  const template = $('#map').cloneNode(true)
  const pages = new Map()
  const search = $('#search')
  let active
  const world = $('#world')
  search.onkeydown = (e) => {
    if (e.isComposing) return
    if (e.key === 'Enter') {
      e.preventDefault()
      if (!$('#list').hidden) $('#list a')?.click()
    }
    if (e.key === 'Escape' && search.value && !document.body.classList.contains('open')) {
      e.preventDefault()
      search.value = ''
      search.oninput()
    }
  }
  function switchTo(theme) {
    if (active === theme) return
    if (active) {
      const page = pages.get(active)
      page.query = search.value
      page.top = world.scrollTop
      if (!document.body.classList.contains('open') && page.root.contains(document.activeElement))
        page.last = document.activeElement
    }
    $('#map').replaceWith(pages.get(theme)?.root || template.cloneNode(true))
    active = theme
    $('#view').hidden = theme !== 'home'
    world.classList.toggle('overview', theme === 'home')
    if (!pages.has(theme)) {
      search.value = ''
      pages.set(theme, theme === 'home' ? createUniverse($('#map'), search) : create(theme))
    }
    const page = pages.get(theme)
    search.value = page.query
    search.oninput = page.input
    world.scrollTop = page.top || 0
  }
  function create(theme) {
    const layout = themes[theme].layout
    const root = $('#map')
    root.dataset.theme = theme
    $('h1').textContent = themes[theme].title
    $('#field').innerHTML = Object.entries(themes)
      .map(([id, t]) => `<option value="${id}">${t.label}</option>`)
      .join('')
    $('#field').value = theme
    // Only render this map's nodes and edges, even if the catalog grows.
    const visible = lessons.filter((c) => layout[c.id])
    const links = relations.filter((r) => layout[r.from] && layout[r.to])
    // Keep the reading and tab order intact while separating crossing chords.
    const ids = visible.map(c => c.id)
    const order = {
      forecasting: ['error', 'me', 'mape', 'wape', 'mae', 'rmse'],
      probability: ['event-probability', 'conditional-probability', 'event-independence', 'bayes-theorem',
        'distribution-variance', 'expectation', 'discrete-distribution', 'random-variable'],
      sampling: ['joint-distribution', 'pearson-correlation', 'covariance', 'standard-error',
        'central-limit-theorem', 'sampling-distribution', 'random-sample'],
      'forecast-validation': ['interval-coverage', 'naive-forecast', 'chronological-split', 'rolling-origin',
        'mase', 'quantile-forecast', 'pinball-loss', 'interval-score'],
    }[theme]
    const points = fieldOrbit(order?.length === ids.length && ids.every(id => order.includes(id)) ? order : ids)
    const concepts = visible.map((c) => ({ ...c, ...layout[c.id], ...points[c.id] }))
    let current
    const sky = $('#sky'),
      list = $('#list'),
      search = $('#search')

    sky.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="#597995" stroke-width=".22">' +
      spokes(points) +
      links
        .map(({ from: a, to: b, kind }) => {
          const p = points[a],
            q = points[b]
          // Route diameters around the central field label.
          const segment = theme === 'aggregation' ? 'Q96 50'
            : a === 'me' && b === 'mae' ? 'Q72 64' : 'L'
          const line = `M${p.x} ${p.y} ${segment} ${q.x} ${q.y}`
          return `<path class="edge t${kinds.indexOf(kind)}" d="${line}"/><path class="hit" d="${line}"/>`
        })
        .join('') +
      '</svg><div class="orbit-root field-root"><b>' + themes[theme].label + '</b></div>' +
      concepts
        .map(
          (c) =>
            `<a href="#${c.id}" class="node" style="left:${c.x}%;top:${c.y}%;--c:${c.color}" title="${c.q}"><span class="orb"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${'<path d="' + c.path + '"/>'}</svg></span><b>${c.key}</b></a>`,
        )
        .join('')
    const scopeLegend = mountLegend(sky, links)
    function mode(show) {
      if (show) scopeLegend(current?.id)
      sky.hidden = show
      list.hidden = !show
      $('#graph').setAttribute('aria-pressed', !show)
      $('#questions').setAttribute('aria-pressed', show)
      $('footer').hidden = show
      if (!show) {
        search.value = ''
        return
      }
      const term = search.value.normalize('NFKC').trim().toLowerCase()
      if (term) {
        list.innerHTML = searchResults(term)
        return
      }
      const results = concepts
        .map(
          (c) =>
            `<a href="#${c.id}" style="--c:${c.color || positions[c.id]?.color || 'var(--mint)'}"><b>${c.key}</b>${c.q}</a>`,
        )
        .join('')
      list.innerHTML =
        results +
        '<h3>関係から探す</h3>' +
        links.map((r) => `<a href="#${r.href}"><b>${r.kind}</b>${r.question}</a>`).join('')
    }
    $('#graph').onclick = () => mode(false)
    $('#questions').onclick = () => {
      search.value = ''
      mode(true)
    }
    function paint(c) {
      sky.style.setProperty('--active', c?.color || '#8fdacc')
      sky
        .querySelectorAll('.edge')
        .forEach((path, j) =>
          path.classList.toggle('active', !!c && [links[j].from, links[j].to].includes(c.id)),
        )
    }
    sky.querySelectorAll('.node').forEach((n, i) => {
      n.onmouseenter = n.onfocus = () => paint(concepts[i])
      n.onmouseleave = n.onblur = () => paint(current)
    })
    mode(false)
    return {
      root,
      query: '',
      input: () => {
        mode(!!search.value.trim())
        world.scrollTop = 0
      },
      node(id) {
        return sky.querySelector('[href="#' + id + '"]')
      },
      select(id) {
        current = concepts.find((c) => c.id === id)
        sky
          .querySelectorAll('.node')
          .forEach((n, i) =>
            current === concepts[i]
              ? n.setAttribute('aria-current', 'true')
              : n.removeAttribute('aria-current'),
          )
        scopeLegend(id)
        paint(current)
      },
    }
  }
  const [first, section] = location.hash.slice(1).split('/')
  switchTo(
    isOverviewBranch(history.state?.overviewBranch) ? 'home'
    : first === 'map' && Object.hasOwn(themes, section)
      ? section
      : lessons.some((c) => c.id === first)
        ? themeOf(first)
        : 'home',
  )
  return {
    node: (id) => pages.get(active).node(id),
    select(id, page, closing, overviewBranch) {
      const inBranch = id && isOverviewBranch(overviewBranch)
      const next = inBranch ? 'home' : id ? themeOf(id) : page
      const changed = active !== next
      if (changed) {
        if (closing || id) pages.get(active).select()
        switchTo(next)
      }
      const layer = pages.get(active)
      if (next === 'home') layer.setBranch?.(inBranch ? overviewBranch : history.state?.overviewField)
      if (id || (!changed && closing)) layer.select(id)
      if (changed && !closing && !id) {
        const target = next === 'home' ? layer.last : $('#field')
        target?.focus({ preventScroll: true })
      }
    },
  }
}
