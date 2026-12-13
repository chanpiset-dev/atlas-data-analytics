import { properties } from '../core/registry.js'
import { mountLegend } from './legend.js'
import { layout } from './layout.js'
import { relations, kinds } from '../../content/relations/forecasting.js'
import { lessons } from '../../content/concepts/forecasting/index.js'
const $ = (s) => document.querySelector(s)
export function mountMap() {
  // Only render this map's nodes and edges, even if the catalog grows.
  const visible = lessons.filter((c) => layout[c.id])
  const links = relations.filter((r) => layout[r.from] && layout[r.to])
  const concepts = visible.map((c) => ({ ...c, ...layout[c.id] }))
  let current
  const sky = $('#sky'),
    list = $('#list'),
    search = $('#search')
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
  sky.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="#597995" stroke-width=".22">' +
    links
      .map(({ from: a, to: b, kind }) => {
        const p = layout[a],
          q = layout[b]
        const line = `M${p.x} ${p.y} L${q.x} ${q.y}`
        return `<path class="edge t${kinds.indexOf(kind)}" d="${line}"/><path class="hit" d="${line}"/>`
      })
      .join('') +
    '</svg>' +
    concepts
      .map(
        (c) =>
          `<a href="#${c.id}" class="node" style="left:${c.x}%;top:${c.y}%;--c:${c.color}" title="${c.q}"><span class="orb"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${'<path d="' + c.path + '"/>'}</svg></span><b>${c.key}</b><small>${c.label}</small></a>`,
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
    const results = (term ? lessons : concepts)
      .filter((c) =>
        [c.key, c.label, c.q, c.intro, c.tags, c.id]
          .join(' ')
          .normalize('NFKC')
          .toLowerCase()
          .includes(term),
      )
      .map(
        (c) =>
          `<a href="#${c.id}" style="--c:${c.color || layout[c.id]?.color || 'var(--mint)'}"><b>${c.key}</b>${c.q}</a>`,
      )
      .join('')
    const seen = new Set()
    const matches = term
      ? lessons
          .flatMap((c) =>
            c.properties.map((id) => {
              const p = properties.get(id)
              if (
                seen.has(id) ||
                ![p.title, p.aliases || ''].some((s) =>
                  s.normalize('NFKC').toLowerCase().includes(term),
                )
              )
                return ''
              seen.add(id)
              return `<a href="#${c.id}/${id}" style="--c:${c.color || layout[c.id]?.color || 'var(--mint)'}"><b>${c.key}</b>${p.title}</a>`
            }),
          )
          .join('')
      : ''
    const related = (term ? relations : links).filter(
      (r) => !term || [r.question, r.summary, r.kind].some((s) => s.toLowerCase().includes(term)),
    )
    list.innerHTML =
      results + (matches ? '<h3>性質から探す</h3>' + matches : '') ||
      '該当なし。「割合」「ゼロ」などで検索できます。'
    if (related.length) {
      if (!results && !matches) list.innerHTML = ''
      list.innerHTML +=
        '<h3>関係から探す</h3>' +
        related.map((r) => `<a href="#${r.href}"><b>${r.kind}</b>${r.question}</a>`).join('')
    }
  }
  $('#graph').onclick = () => mode(false)
  $('#questions').onclick = () => {
    search.value = ''
    mode(true)
  }
  search.oninput = () => mode(true)
  search.onkeydown = (e) => {
    if (!e.isComposing && e.key === 'Enter') {
      e.preventDefault()
      list.querySelector('a')?.click()
    }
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
