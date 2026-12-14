import { kinds } from '../../content/relations/forecasting.js'
import { byId } from '../core/registry.js'

// Index the current map once. Resolve a category within the selected node's neighborhood.
export function mountLegend(sky, links) {
  const footer = document.querySelector('footer'),
    info = document.querySelector('#connection')
  const edges = [...sky.querySelectorAll('.edge')]
  const all = links.map((_, i) => i)
  const adjacent = new Map()
  links.forEach(({ from, to }, i) => {
    for (const id of [from, to]) {
      if (!adjacent.has(id)) adjacent.set(id, [])
      adjacent.get(id).push(i)
    }
  })
  footer.innerHTML = kinds
    .map(
      (kind, i) =>
        `<button aria-pressed="false" aria-controls="connection" class="line${i}">${kind}</button>`,
    )
    .join('')
  const buttons = [...footer.children]
  let filter = -1,
    groups = [],
    neighborhood = null,
    saved = null
  function choose(i, edge, scroll = true) {
    filter = i
    const matches = groups[i] || []
    const index = edge ?? matches[0]
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    edges.forEach((path, j) => {
      const local = !neighborhood || neighborhood.has(j)
      const selected = local && links[j].kind === kinds[i]
      path.classList.toggle('dim', !local || (i >= 0 && !selected))
      path.classList.toggle('match', selected)
      path.classList.toggle('chosen', index === j)
      path.nextElementSibling.style.pointerEvents = local ? '' : 'none'
    })
    info.hidden = index === undefined
    if (info.hidden) return
    const { from, to, question, summary, href } = links[index]
    const pair = [from, to].map((id) => byId.get(id).key).join(i < 2 ? ' → ' : ' ・ ')
    info.innerHTML = `<div><button aria-label="関係の説明を閉じる">×</button><b>${pair}</b></div>
    <h3>${question}</h3><p>${summary}</p>
    <div class="row"><a href="#${href}">${href.endsWith('/definition') ? '定義' : '性質'}を見る →</a>
    ${matches.length > 1 ? `<button class="next">次の関係　${matches.indexOf(index) + 1} / ${matches.length} ›</button>` : ''}</div>`
    info.querySelector('button').onclick = () => {
      choose(-1)
      buttons[i].focus()
    }
    const next = info.querySelector('.next')
    if (next)
      next.onclick = () => {
        choose(i, matches[(matches.indexOf(index) + 1) % matches.length])
        info.querySelector('.next').focus()
      }
    if (scroll) info.scrollIntoView({ block: 'nearest' })
  }
  buttons.forEach((b, i) => (b.onclick = () => choose(filter === i ? -1 : i)))
  sky
    .querySelectorAll('.hit')
    .forEach((path, j) => (path.onclick = () => choose(kinds.indexOf(links[j].kind), j)))
  document.addEventListener('keydown', (e) => {
    if (
      sky.isConnected &&
      e.key === 'Escape' &&
      filter >= 0 &&
      !document.body.classList.contains('open')
    ) {
      buttons[filter].focus()
      choose(-1)
    }
  })
  let current
  function scope(id) {
    if (!current && id)
      saved = { filter, index: edges.findIndex((p) => p.classList.contains('chosen')) }
    const restore = current && !id ? saved : null
    current = id
    const visible = id ? adjacent.get(id) || [] : all
    neighborhood = id ? new Set(visible) : null
    groups = kinds.map((kind) =>
      visible
        .filter((j) => links[j].kind === kind)
        .sort((a, b) => Number(!!links[b].primary) - Number(!!links[a].primary)),
    )
    buttons.forEach((b, i) => {
      b.hidden = !groups[i].length
    })
    footer.setAttribute(
      'aria-label',
      id ? byId.get(id).key + 'の関係で絞り込む' : '関係の種類で絞り込む',
    )
    choose(restore?.filter ?? -1, restore?.index >= 0 ? restore.index : undefined, false)
  }
  scope()
  return scope
}
