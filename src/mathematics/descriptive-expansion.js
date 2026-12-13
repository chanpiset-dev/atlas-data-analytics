import { describe } from './descriptive.js'
import { sum } from './metrics.js'

export function weightedAverage(values, weights) {
  if (
    values.length !== weights.length ||
    !values.every(Number.isFinite) ||
    !weights.every((w) => Number.isFinite(w) && w >= 0)
  )
    throw new RangeError('有限の値と対応する非負の重みが必要です')
  const total = sum(weights)
  return total === 0 ? null : sum(values.map((x, i) => weights[i] * x)) / total
}

export function aggregateErrors(rows, grain) {
  if (!['cell', 'product', 'week', 'total'].includes(grain))
    throw new RangeError('集計粒度が不明です')
  const cells = new Set()
  const groups = new Map()
  for (const { product, week, actual, forecast } of rows) {
    const cell = product + '・' + week
    if (cells.has(cell) || ![actual, forecast].every((v) => Number.isFinite(v) && v >= 0))
      throw new RangeError('商品と週が一意で、実績・予測が非負の有限値である必要があります')
    cells.add(cell)
    const key = { cell, product, week, total: '商品・週全体' }[grain]
    const group = groups.get(key) ?? { key, actual: 0, forecast: 0 }
    group.actual += actual
    group.forecast += forecast
    groups.set(key, group)
  }
  return [...groups.values()].map((g) => ({ ...g, error: g.actual - g.forecast }))
}

// The caller supplies the ordered observations from describe(). Repeated values retain their mass.
export function empiricalCount(order, threshold) {
  return order.filter(({ x }) => x <= threshold).length
}

export function empiricalQuantile(order, p) {
  if (!Number.isFinite(p) || p <= 0 || p > 1) throw new RangeError('0 < p ≤ 1 が必要です')
  return order.find((_, i) => (i + 1) / order.length >= p)?.x ?? null
}

export function spreadSummary(values) {
  const stats = describe(values)
  if (!stats) return null
  const sd = Math.sqrt(stats.variance)
  return { ...stats, sd, scores: stats.deviations.map((d) => (sd === 0 ? null : d / sd)) }
}
