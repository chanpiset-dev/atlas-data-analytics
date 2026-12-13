import { lessons, byId } from '../core/registry.js'
import { paths } from '../../content/relations/exploration.js'
import { themes, layout } from './layout.js'
import { searchResults } from './search.js'

// Stable positions within each field. Reading order stays independent of the drawing.
const places = {
  error: [16, 49, 17, 31],
  me: [46, 22, 42, 19],
  mae: [84, 43, 79, 68],
  rmse: [50, 76, 21, 71],
  mape: [37, 49, 49, 59],
  wape: [70, 17, 74, 27],
  mean: [59, 24, 18, 40],
  median: [15, 43, 78, 33],
  variance: [63, 70, 48, 69],
}
const pair = (p) => byId.get(p.from).key + ' × ' + byId.get(p.target).key
function heading(id, t) {
  return `<a class="field-name" data-map="${id}" href="#map/${id}"><b>${t.label} <span>→</span></b><small>${t.ids.length} 概念</small><span>${t.title}</span></a>`
}
function contours() {
  return `<svg class="contours" viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true">${[1, 0.94, 0.87].map((v, i) => `<path transform="translate(250 150) scale(${v}) translate(-250 -150)" stroke-dasharray="${i === 2 ? '2 5' : 'none'}" d="M10 141 C8 36 112 10 222 16 S477 2 488 119 S342 280 243 284 S11 270 10 141Z"/>`).join('')}</svg>`
}
function stars(field) {
  return field.ids
    .map((id) => {
      const [x, y, u, v] = places[id],
        c = byId.get(id)
      return `<a class="star" href="#${id}" title="${c.q}" style="--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%"><span class="orb"><svg aria-hidden="true" viewBox="0 0 40 40"><path d="${layout[id].path}"/></svg></span><b>${c.key}</b></a>`
    })
    .join('')
}
// Only the primary field counts. Reuse of a property or a link never creates a second star.
export function overviewIndex(catalog, domains, path) {
  const groups = new Map(Object.entries(domains).map(([id, t]) => [id, { ...t, ids: [] }]))
  const seen = new Set()
  for (const c of catalog) {
    if (seen.has(c.id)) continue
    seen.add(c.id)
    groups.get(c.theme || 'forecasting').ids.push(c.id)
  }
  const compact = groups.size > 2 || catalog.some((c) => !Object.hasOwn(places, c.id))
  const visible = compact ? [path.from, path.target] : [...seen]
  return { fields: [...groups], compact, visible }
}
const { fields, compact } = overviewIndex(lessons, themes, paths[0])
function chart() {
  if (compact)
    return (
      '<div class="constellations compact">' +
      fields
        .map(
          ([id, t]) =>
            `<section class="domain ${id}">${heading(id, t)}<div data-ends="${id}"></div></section>`,
        )
        .join('') +
      '</div>'
    )
  return `<div class="constellations">
 <svg id="arc" aria-hidden="true"><path/><path/></svg>
 ${fields
   .map(
     ([id, t]) => `<section class="sector ${id}">${heading(id, t)}
 <div class="cloud">${contours()}${stars(t)}</div></section>`,
   )
   .join('')}
 </div>`
}
function directory() {
  return fields
    .map(
      ([id, t]) =>
        `<section class="domain ${id}">${heading(id, t)}${t.ids
          .map((k) => {
            const c = byId.get(k)
            return `<a class="index-entry" href="#${k}"><b>${c.key}</b><span>${c.q}</span></a>`
          })
          .join('')}</section>`,
    )
    .join('')
}

// Do not run a decorative route through an unrelated target. The pair remains named in the card.
function drawArc(root, p) {
  if (!root.isConnected || compact) return
  const arc = root.querySelector('#arc')
  const [line, spark] = arc.children
  const frame = arc.getBoundingClientRect()
  if (!frame.width) return
  const stars = [...root.querySelectorAll('.star')]
  const [start, end] = [p.from, p.target].map((id) => stars.find((s) => s.hash === '#' + id))
  const point = (el) => {
    const r = el.querySelector('.orb').getBoundingClientRect()
    return [r.x - frame.x + r.width / 2, r.y - frame.y + r.height / 2]
  }
  const [x, y] = point(start),
    [u, v] = point(end)
  const boxes = stars.filter((s) => s !== start && s !== end).map((s) => s.getBoundingClientRect())
  boxes.push(
    ...[...root.querySelectorAll('.sector .field-name,.star.chosen b')].map((s) =>
      s.getBoundingClientRect(),
    ),
  )
  const vertical = matchMedia('(max-width:840px)').matches
  for (const bend of vertical ? [70, 102, 0, -70, 130, -130] : [65, 0, -60, 136, -136]) {
    const cx = vertical ? Math.max(x, u) + bend : (x + u) / 2,
      cy = vertical ? (y + v) / 2 : (y + v) / 2 + bend
    line.setAttribute('d', `M${x} ${y}Q${cx} ${cy} ${u} ${v}`)
    const len = line.getTotalLength()
    let clear = true
    for (let d = 8; d < len - 8; d += 6) {
      const pt = line.getPointAtLength(d),
        a = pt.x + frame.x,
        b = pt.y + frame.y
      if (
        a < frame.left + 4 ||
        a > frame.right - 4 ||
        b < frame.top ||
        b > frame.bottom ||
        boxes.some((r) => a > r.left - 3 && a < r.right + 3 && b > r.top - 3 && b < r.bottom + 3)
      ) {
        clear = false
        break
      }
    }
    if (!clear) continue
    const m = line.getPointAtLength(len / 2)
    spark.setAttribute('d', `M${m.x} ${m.y - 10}q1 9 9 10q-8 1 -9 10q-1 -9 -9 -10q8 -1 9 -10`)
    return
  }
  line.removeAttribute('d')
  spark.removeAttribute('d')
}
export function createUniverse(root, search) {
  root.dataset.theme = 'home'
  root.innerHTML = `<div class="overview-title"><h1>全分野</h1><small>${fields.length} 分野　/　${lessons.length} 概念</small></div>
 ${chart()}<div id="directory" hidden>${directory()}</div>
 <section id="cross">
 <div><div class="pair-title"><b>分野をつなぐ問い</b><span></span></div>
 <h2 id="cross-question" aria-live="polite"></h2></div>
 <div class="cross-actions"><button aria-haspopup="dialog">ほかの問い ›</button><a aria-describedby="cross-question">理由を見る →</a></div>
 </section>
 <div class="list" id="list" hidden></div>
 <dialog id="path-picker" aria-labelledby="path-title"><div class="row"><h2 id="path-title">分野をつなぐ問い</h2><button aria-label="問いの一覧を閉じる">×</button></div>
 ${paths.map((p, i) => `<button data-path="${i}"><b>${pair(p)}</b>${p.question}</button>`).join('')}</dialog>`
  const find = (q) => root.querySelector(q)
  const list = find('#list'),
    cross = find('#cross'),
    picker = find('#path-picker'),
    sky = find('.constellations'),
    view = document.querySelector('#view')
  let path = paths[0],
    index = false
  function redraw() {
    drawArc(root, path)
  }
  function choose(p) {
    path = p
    if (compact) {
      const { visible } = overviewIndex(lessons, themes, p)
      for (const [id, t] of fields) {
        find('[data-ends="' + id + '"]').innerHTML = visible
          .filter((k) => t.ids.includes(k))
          .map((k) => `<a class="index-entry" href="#${k}"><b>${byId.get(k).key}</b></a>`)
          .join('')
      }
    }
    for (const el of root.querySelectorAll('.star,.index-entry'))
      el.classList.toggle('chosen', [p.from, p.target].includes(el.hash.slice(1)))
    cross.querySelector('span').textContent = pair(p)
    cross.querySelector('h2').textContent = p.question
    cross.querySelector('a').href = '#' + p.source
    for (const el of picker.querySelectorAll('[data-path]'))
      el.setAttribute('aria-pressed', paths[el.dataset.path] === p)
    redraw()
  }
  choose(path)
  new ResizeObserver(redraw).observe(sky)
  document.fonts.ready.then(redraw)
  cross.querySelector('button').onclick = () => {
    picker.showModal()
    picker.querySelector('[aria-pressed=true]').focus()
  }
  picker.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    picker.close()
    if (b.dataset.path) choose(paths[b.dataset.path])
  }
  function input() {
    const term = search.value.trim()
    list.hidden = !term
    list.innerHTML = term ? searchResults(term) : ''
    find('.overview-title').hidden = cross.hidden = !!term
    sky.hidden = index || !!term
    find('#directory').hidden = !index || !!term
    for (const b of view.children)
      b.setAttribute('aria-pressed', !term && (b.dataset.view === 'list') === index)
    document.querySelector('#world').scrollTop = 0
  }
  view.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    search.value = ''
    index = b.dataset.view === 'list'
    input()
  }
  input()
  return {
    root,
    query: '',
    input,
    select: redraw,
    node: (id) => root.querySelector(`.star[href="#${id}"], .constellations .index-entry[href="#${id}"]`),
  }
}
