import { fmt } from '../core/format.js'
import { rowName } from '../experiments/series.js'

// Keep a common horizontal axis across rows and edits. Identity follows the input, not rank.
export function seriesPlot(s, m, k) {
  const spread = k === 'variance'
  const x = (v) => (100 * (v - s.min)) / (s.max - s.min)
  const marker = (key, v) => `<i class="pin ${key}" style="left:${x(v)}%"></i>`
  const rows = (k === 'median' ? m.order : s.values.map((x, i) => ({ x, i })))
    .map(({ x: v, i }) => {
      const middle = i === m.lo.i || i === m.hi.i
      const range = spread
        ? `<i class="gap" style="left:${Math.min(x(m.mean), x(v))}%;width:${Math.abs(x(v) - x(m.mean))}%"></i>`
        : ''
      return `<button type="button" class="point" data-row="${i}" aria-label="${rowName(s, i)} ${v}${s.unit}${middle && k === 'median' ? ' 中央' : ''}"><span>${rowName(s, i)}</span><span class="rail">${range}${marker('mean', m.mean)}${spread ? '' : marker('median', m.median)}${marker(middle && k === 'median' ? 'dot central' : 'dot', v)}</span><span>${v}</span></button>`
    })
    .join('')
  return `<figcaption>${k === 'median' ? '小さい順 · 金色の点が中央' : spread ? '平均からの距離' : '各値と2つの中心'}（${s.unit}）</figcaption>
 <div class="axis-labels"><span>${s.min}</span><span>${s.max}</span></div>${rows}
 <div class="series-key"><span>┊ 平均 ${fmt(m.mean)}</span>${spread ? '' : `<span>│ 中央値 ${fmt(m.median)}</span>`}</div>
 ${spread ? `<div class="sq-list"><small>偏差の二乗（${s.unit}²）</small>${m.deviations.map((v, i) => `<span data-row="${i}">${rowName(s, i)}　${fmt(v * v)}</span>`).join('')}</div>` : ''}`
}
