import { labels } from '../experiments/scenarios.js'
const fmt = (x) =>
  x === null
    ? '定義不可'
    : x !== 0 && Math.abs(x) < 0.005
      ? Number(x.toPrecision(3)).toString()
      : Number(x.toFixed(2)).toString()
const signed = (x) => (x > 0 ? '+' + fmt(x) : fmt(x))
function display(m, id) {
  const v = m[id]
  return v === null
    ? '定義不可'
    : (id === 'me' || id === 'error' ? signed(v) : fmt(v)) + (id.endsWith('ape') ? ' %' : ' 個')
}
function reason(m, k) {
  if (k === 'mape' && m.rates.includes(null))
    return (
      labels
        .filter((_, i) => !m.y[i])
        .map((label) => '商品' + label)
        .join('・') + ' の実績が 0 のため、商品別の誤差率も MAPE も定義できません。'
    )
  if (k === 'wape' && !m.total) return '総実績が 0 のため、WAPE は定義できません。'
  return ''
}
export { fmt, signed, display, reason }
