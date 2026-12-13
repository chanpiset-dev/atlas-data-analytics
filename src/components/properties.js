import { bridges } from '../../content/relations/descriptive.js'
import { fieldNames } from '../experiments/series.js'
import { setSection } from '../core/router.js'
import { byId, properties } from '../core/registry.js'
import { kinds } from '../../content/glossary/kinds.js'
import { proofNotation } from '../../content/glossary/symbols.js'
import { aligned, eq, prose, inline, sub, act, tex } from './formula.js'
import { allocation, signedTrial } from '../experiments/scenarios.js'
import { metrics, variance } from '../mathematics/metrics.js'
import { fmt, signed } from '../core/format.js'

const note = (p) => prose(proofNotation + (p.id === 'E1' ? '' : tex` @\sum_i@ は全商品の合計。`))
const section = (s) =>
  s.startsWith('=') ? eq(s.slice(1)) : s.startsWith(':') ? sub(s.slice(1)) : prose(s)
function proofSteps(steps) {
  let result = ''
  for (let i = 0; i < steps.length; i++) {
    const line = steps[i]
    if (line.startsWith('=') && steps[i + 1]?.startsWith('==')) {
      const expr = line.slice(1)
      const pos = expr.indexOf('=')
      const rows = pos > 0 ? [expr.slice(pos)] : [expr]
      while (steps[i + 1]?.startsWith('==')) rows.push(steps[++i].slice(1))
      // Start long derivations on their own line, then align continuations.
      result +=
        pos > 0 ? aligned(expr.slice(0, pos), rows) : eq(rows[0]) + aligned('', rows.slice(1))
    } else result += section(line)
  }
  return result
}
const badge = (p) =>
  `<button class="kind" aria-haspopup="dialog" data-kind="${p.id}">${kinds[p.type][0]} <span>${p.type}</span> <i>?</i></button>`
function property(p, k, open) {
  const { id, title, claim, type } = p
  const source =
    p.from && !byId.get(k).properties.includes(p.from)
      ? `<a class="jump" href="#${[...byId.values()].find((c) => c.properties.includes(p.from)).id}/${p.from}">前提　${properties.get(p.from).title} ↗</a>`
      : p.from
        ? `<button class="jump" data-jump="${p.from}">前提　${properties.get(p.from).title} ↗</button>`
        : ''
  const preview = p.demo
    ? `<div class="mini" data-demo="${p.demo}">
 <div class="mini-top"><b>3商品の誤差</b><small>実績は各40個</small></div>
 <div class="mini-plot"></div>
 ${p.demo === 'spread' ? '<label>集中度<input type="range" min="0" max="10" value="10"><output></output></label>' : '<button class="flip" aria-pressed="false">商品Aの符号を反転</button>'}
 <div class="mini-result" aria-live="polite"></div></div>`
    : ''
  const bridge = bridges.find((b) => b.source === k + '/' + id)
  const transfer = bridge
    ? `<a class="jump" data-copy="${bridge.field}" href="#${bridge.target}">${p.demo ? 'この例' : '実験タブ'}の${fieldNames[bridge.field]}で${byId.get(bridge.target).key}を調べる ↗</a>`
    : ''
  const consequence = p.next
    ? `<button class="jump consequence" data-jump="${p.next}">系　${properties.get(p.next).title} →</button>`
    : ''
  const witness = type === 'Counterexample'
  const notation = (p.notation ? note(p) : '') + (p.symbols ? prose(p.symbols) : '')
  const theory =
    (p.statementSymbols ? prose(p.statementSymbols) : notation) + (p.formula ? eq(p.formula) : '')
  const links = (p.links || [])
    .map(([href, label]) => `<a class="jump" href="#${href}">${label} ↗</a>`)
    .join('')
  return `<section class="property" id="prop-${id}">
 <div class="statement" data-kind-name="${type}">
 <div class="prop-head">${badge(p)}${p.priority === '深' ? '<small>発展</small>' : ''}</div>
 <h3><button class="prop-title" data-toggle="${id}" aria-controls="body-${id} more-${id}" aria-expanded="${open}">${title}</button></h3>
 <div id="body-${id}" ${open ? '' : 'hidden'}>
 <p class="claim">${inline(claim)}</p>
 ${theory}
 ${witness ? `<p class="witness">${inline(p.example)}</p>` : ''}
 </div></div>
 <div id="more-${id}" class="support" ${open ? '' : 'hidden'}>
 ${witness ? '' : `<div class="observation"><b>${p.demo ? '実験' : '例'}</b>${inline(p.example)}</div>`}
 ${preview}
 ${p.compare ? '<button class="jump" data-go="use">モデルの選び方を比較する →</button>' : ''}
 <div class="actions">${(p.tests || []).map((args) => act(...args)).join('')}</div>
 ${transfer}
 ${p.series ? `<button class="jump" data-series="${p.series}">例を動かす →</button>` : ''}
 <details class="derive"><summary aria-label="${kinds[type][2]}　${title}">${p.demo ? 'なぜ？　数式と証明を見る' : kinds[type][2]}</summary>
 ${p.demo ? (p.intuition ? prose(p.intuition) : '') + notation + '<div class="dispersion"></div>' : ''}
 ${byId.get(k).experiment === 'summary' ? '' : byId.get(k).theme === 'descriptive' ? (id === 'L1' ? prose(tex`件数を正の整数 @n@、番号を @i@ とする。@\sum_i@ は全件の和。`) : '') : !p.notation && p.proof.some((s) => s.includes('@') || s.includes('\\sum')) ? note(p) : ''}
 ${source}${proofSteps(p.proof)}${links}
 </details>
 ${consequence}
 </div></section>`
}
export function proof(k) {
  const c = byId.get(k)
  return (
    `<div class="trail"><small>${c.key} の性質</small><button data-go="definition">定義を確認 ↗</button></div>` +
    [c.lead, ...c.properties.filter((id) => id !== c.lead)]
      .map((id) => property(properties.get(id), k, id === c.lead))
      .join('')
  )
}
export function trialSettings(button) {
  const key = button.dataset.try
  const root = button.closest('#proof')
  if (!root) return {}
  const level = root.querySelector('[data-demo=spread] input')
  const sign = root.querySelector('[data-demo=sign] .flip')
  if (key === '誤差を配分' && level) return { level: +level.value }
  if (key === '符号を反転' && sign) return { reverse: sign.getAttribute('aria-pressed') === 'true' }
  return {}
}
export function miniValues(el) {
  if (!el) return null
  const input = el.querySelector('input')
  return input
    ? { level: +input.value }
    : { reverse: el.querySelector('.flip').getAttribute('aria-pressed') === 'true' }
}
function drawMini(el) {
  const spread = el.dataset.demo === 'spread'
  const input = el.querySelector('input')
  const reverse = el.querySelector('.flip')?.getAttribute('aria-pressed') === 'true'
  const m = metrics(...(spread ? allocation(+input.value) : signedTrial(reverse)))
  if (input) el.querySelector('output').textContent = input.value + ' / 10'
  el.querySelector('.mini-plot').innerHTML = m.e
    .map(
      (v, i) =>
        `<div><b>${'ABC'[i]}</b><span class="track"><i style="left:${spread ? 0 : v < 0 ? 0 : 50}%;width:${spread ? (100 * v) / 30 : 50}%"></i><em style="left:${spread ? 100 / 3 : 50}%"></em></span><span>${spread ? v : signed(v)} 個</span></div>`,
    )
    .join('')
  const a = variance(m.abs),
    e = variance(m.e)
  el.querySelector('.mini-result').innerHTML =
    `<small>${spread ? '破線は平均10個　右端30個' : '中央が0個　両端は±10個'}</small>
 <div class="measures">${(spread ? ['mae', 'rmse'] : ['me', 'mae', 'rmse']).map((k) => `<span>${k.toUpperCase()} <b>${fmt(m[k])}</b> 個</span>`).join('')}</div>
 <div class="finding">${spread ? (a ? '均等ならRMSEは10個。今はMAEより大きい。' : '全て10個で、MAEとRMSEが一致。') : reverse ? '大きさは同じ。向きが混ざり、MEだけが低下。' : '向きも大きさも同じ。3指標が一致。'}</div>
 `
  el.closest('.property').querySelector('.dispersion').textContent = spread
    ? '現在の配分　偏差の二乗和 ' + fmt(3 * a) + ' 個² ÷ 3 ＝ 分散 ' + fmt(a) + ' 個²'
    : '現在の分散　符号付き ' + fmt(e) + ' 個² ／ 絶対値 ' + fmt(a) + ' 個²'
}
export function initProperties(root) {
  root.querySelectorAll('.mini').forEach((el) => {
    drawMini(el)
    el.oninput = () => drawMini(el)
    const flip = el.querySelector('.flip')
    if (flip)
      flip.onclick = () => {
        flip.setAttribute('aria-pressed', String(flip.getAttribute('aria-pressed') !== 'true'))
        drawMini(el)
      }
  })
  root.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.toggle) toggleProperty(b, b.getAttribute('aria-expanded') !== 'true')
    if (b.dataset.jump) revealProperty(b.dataset.jump)
    if (b.dataset.kind) {
      const p = properties.get(b.dataset.kind),
        [name, meaning] = kinds[p.type]
      const dialog = document.querySelector('#gloss')
      dialog.querySelector('h3').textContent = name + '　' + p.type
      dialog.querySelector('p').textContent = meaning
      dialog.querySelector('small').textContent = 'この項目では「' + p.title + '」を扱います。'
      dialog.querySelector('button').onclick = () => dialog.close()
      dialog.showModal()
    }
  }
}
function toggleProperty(b, open) {
  setSection(open ? b.dataset.toggle : null)
  b.setAttribute('aria-expanded', String(open))
  for (const id of b.getAttribute('aria-controls').split(' '))
    document.getElementById(id).hidden = !open
}
export function revealProperty(id) {
  const b = document.querySelector('[data-toggle="' + id + '"]')
  if (!b) return
  toggleProperty(b, true)
  b.closest('section').scrollIntoView({ block: 'start' })
  b.focus({ preventScroll: true })
}
