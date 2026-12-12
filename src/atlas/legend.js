import { relations, kinds, prompts, paths } from '../../content/relations/forecasting.js'
import { byId } from '../core/registry.js'
export function mountLegend(sky) {
  const footer = document.querySelector('footer'),
    info = document.querySelector('#connection')
  let filter = -1,
    index = -1
  const name = (i) =>
    relations[i]
      .slice(0, 2)
      .map((id) => byId.get(id).key)
      .join(relations[i][4] === '定義' || relations[i][4] === '導出' ? ' → ' : ' ・ ')
  footer.innerHTML = prompts
    .map(
      (s, i) =>
        `<button aria-pressed="false" aria-controls="connection" class="line${i}">${s}</button>`,
    )
    .join('')
  function choose(i, edge) {
    filter = i
    const matches = relations
      .map((r, j) => (kinds.indexOf(r[4]) === i ? j : -1))
      .filter((j) => j >= 0)
    index = edge ?? matches.find((j) => paths[j][0] === 'mae/A3') ?? matches[0]
    footer
      .querySelectorAll('button')
      .forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    sky.querySelectorAll('.edge').forEach((p, j) => {
      p.classList.toggle('dim', i >= 0 && !matches.includes(j))
      p.classList.toggle('match', i >= 0 && matches.includes(j))
    })
    info.hidden = i < 0
    if (i < 0) return
    const [link, example] = paths[index]
    info.innerHTML = `<div><b>${kinds[i]}</b>　${name(index)} <button aria-label="関係の説明を閉じる">×</button></div>
  <p>${example}</p>
  <div class="row"><a href="#${link}">${i === 0 ? '定義と具体例' : '性質と実験'}を見る →</a>
  ${matches.length > 1 ? `<button class="next">次の例　${matches.indexOf(index) + 1} / ${matches.length} ›</button>` : ''}</div>`
    info.querySelector('button').onclick = () => {
      choose(-1)
      footer.children[i].focus()
    }
    info.scrollIntoView({ block: 'nearest' })
    const next = info.querySelector('.next')
    if (next)
      next.onclick = () => {
        choose(i, matches[(matches.indexOf(index) + 1) % matches.length])
        info.querySelector('.next').focus()
      }
  }
  ;[...footer.children].forEach((b, i) => (b.onclick = () => choose(filter === i ? -1 : i)))
  sky.querySelectorAll('.hit').forEach((el, j) => {
    el.onclick = () => choose(kinds.indexOf(relations[j][4]), j)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && filter >= 0 && !document.body.classList.contains('open')) {
      footer.children[filter].focus()
      choose(-1)
    }
  })
  return () => choose(-1)
}
