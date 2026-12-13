import { sum, variance } from './metrics.js'
export function describe(values) {
  if (!values.length) return null
  if (!values.every(Number.isFinite)) throw RangeError('有限の値が必要です')
  const order = values.map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x)
  const n = order.length,
    lo = order[Math.floor((n - 1) / 2)],
    hi = order[Math.floor(n / 2)]
  const total = sum(values),
    mean = total / n
  return {
    n,
    order,
    lo,
    hi,
    total,
    mean,
    median: (lo.x + hi.x) / 2,
    variance: variance(values),
    deviations: values.map((v) => v - mean),
  }
}
