import { lessons, byId } from '../core/registry.js'
import { themes } from './layout.js'
import { searchResults } from './search.js'
import { orbit, spokes } from './constellation.js'
import { isOverviewBranch, mountOverviewBranches, overviewBranchPanels, overviewBranchesEnabled } from './overview-branches.js'

const fieldMarks = ['↗', 'μ', 'Σ', 'Q', 'P', 'ρ', 't']
const colors = ['#72dcc8', '#bfadff', '#f5c887', '#81c5f2', '#9bdd9c', '#f4a3c3', '#9faeff']

// A shared property or relationship never creates a second catalog entry.
export function overviewIndex(catalog, domains) {
  const groups = new Map(Object.entries(domains).map(([id, t]) => [id, { ...t, ids: [] }]))
  const seen = new Set()
  for (const c of catalog) {
    if (seen.has(c.id)) continue
    seen.add(c.id)
    groups.get(c.theme || 'forecasting').ids.push(c.id)
  }
  return [...groups]
}

const fields = overviewIndex(lessons, themes)

function chart() {
  const points = orbit(fields.map(([id]) => id), 34, 36)
  return `<div class="orbit-map home-orbit">
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${spokes(points)}</svg>
    <div class="orbit-root"><b>データ分析</b></div>
    ${fields.map(([id, t], i) => {
      const style = `--x:${points[id].x}%;--y:${points[id].y}%;--c:${colors[i % colors.length]}`
      const label = `<span class="orbit-star" aria-hidden="true">${fieldMarks[i] ?? '✦'}</span>
        <b>${t.label}</b><small>${t.ids.length} 概念</small>`
      return isOverviewBranch(id)
        ? `<button type="button" class="orbit-node" data-orbit-field="${id}" data-branch-toggle="${id}" style="${style}"
          aria-expanded="false" aria-controls="branch-${id}">${label}</button>`
        : `<a class="orbit-node" data-orbit-field="${id}" data-map="${id}" href="#map/${id}" style="${style}" title="${t.title}">${label}</a>`
    }).join('')}
  </div>`
}

function directory() {
  return fields.map(([id, t]) => `<section class="domain ${id}">
    <a class="field-name" data-map="${id}" href="#map/${id}"><b>${t.label}</b><small>${t.ids.length} 概念</small><span>${t.title}</span></a>
    ${t.ids.map((id) => `<a class="index-entry" href="#${id}"><b>${byId.get(id).key}</b><span>${byId.get(id).q}</span></a>`).join('')}
  </section>`).join('')
}

export function createUniverse(root, search) {
  root.dataset.theme = 'home'
  const diagram = overviewBranchesEnabled
    ? `<div class="overview-workspace">${chart()}${overviewBranchPanels(fields, colors)}
      <svg class="overview-connector" aria-hidden="true" hidden></svg>
      <aside class="overview-reasons" aria-label="選んだ概念の関係" hidden>
        <div role="status" id="overview-relation-reasons"><strong></strong><small class="overview-scroll-hint"></small><ul></ul></div>
        <a class="overview-detail-link">詳細を開く →</a>
      </aside></div>`
    : chart()
  root.innerHTML = `<div class="overview-title"><h1>全分野</h1><small>${fields.length} 分野　/　${lessons.length} 概念</small></div>
    ${diagram}<div id="directory" hidden>${directory()}</div><div class="list" id="list" hidden></div>`
  const find = (q) => root.querySelector(q)
  const workspace = find('.overview-workspace')
  const branches = workspace ? mountOverviewBranches(workspace) : null
  const diagramRoot = workspace || find('.home-orbit')
  const list = find('#list')
  const view = document.querySelector('#view')
  let index = false
  function input() {
    const term = search.value.trim()
    list.hidden = !term
    list.innerHTML = term ? searchResults(term) : ''
    find('.overview-title').hidden = !!term
    diagramRoot.hidden = index || !!term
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
    root, query: '', input,
    setBranch: branches?.setBranch,
    select(id) { branches?.select(id) },
    node: (id) => root.querySelector(`[data-branch-panel]:not([hidden]) a[href="#${id}"]`) ||
      root.querySelector(`a[href="#${id}"]`),
  }
}
