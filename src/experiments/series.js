import { allocation, signedTrial } from './scenarios.js'
import { metrics } from '../mathematics/metrics.js'
export const fieldNames = { e: '符号付き誤差', abs: '絶対誤差', y: '実績' }
export const sets = {
  sales: { name: '3商品の実績', values: [10, 40, 100], field: 'y' },
  even: { name: '偶数件', values: [10, 40, 60, 100] },
  spread: { name: '絶対誤差を配分', values: [0, 0, 30], field: 'abs' },
  days: { name: '納品日数', values: [2, 3, 25], unit: '日' },
  single: { name: '1件だけ', values: [7] },
  signed: { name: '正負の値', values: [-10, 10, 0] },
}
export function sample(key) {
  const set = sets[key]
  return {
    key,
    name: set.name,
    unit: set.unit || '個',
    field: set.field,
    values: [...set.values],
    level: key === 'spread' ? 10 : null,
  }
}
export function copySeries(field, lab, mini) {
  const values = mini
    ? metrics(...(mini.level !== undefined ? allocation(mini.level) : signedTrial(mini.reverse)))[
        field
      ]
    : lab?.[field]
  if (!values) return null
  return {
    key: 'copy',
    field,
    unit: '個',
    name: (mini ? '性質の例' : '予測評価の実験') + '・' + fieldNames[field],
    values: [...values],
    level: mini?.level ?? null,
  }
}
export function allocate(level) {
  return metrics(...allocation(level)).abs
}
export function rowName(s, i) {
  return s.field ? '商品' + 'ABC'[i] : '値' + (i + 1)
}
