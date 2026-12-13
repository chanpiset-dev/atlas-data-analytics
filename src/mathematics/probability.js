import { sum } from './metrics.js'
import { weightedAverage } from './descriptive-expansion.js'

// Order of the four cells: A∩B, A∩Bᶜ, Aᶜ∩B, Aᶜ∩Bᶜ.
export function eventMasses(weights) {
  if (weights.length !== 4 || !weights.every((w) => Number.isInteger(w) && w >= 0 && w <= 9999))
    throw new RangeError('4区分に0〜9999の整数の重みが必要です')
  const [both, onlyA, onlyB] = weights
  const total = sum(weights)
  const a = both + onlyA
  const b = both + onlyB
  return { total, both, a, b, complementA: total - a }
}

export function probabilityRatio(numerator, denominator) {
  return denominator === 0 ? null : numerator / denominator
}

export function areIndependent({ both, a, b, total }) {
  return total === 0 ? null : both * total === a * b
}

export function discreteDistribution(values, weights) {
  const { total } = eventMasses(weights)
  if (values.length !== weights.length || !values.every(Number.isFinite))
    throw new RangeError('各結果に対応する有限の値が必要です')
  if (!total) return null
  const masses = new Map()
  for (const [i, x] of values.entries()) {
    if (weights[i] > 0) masses.set(x, (masses.get(x) ?? 0) + weights[i])
  }
  return [...masses]
    .sort(([a], [b]) => a - b)
    .map(([x, mass]) => ({
      x,
      mass,
      probability: mass / total,
    }))
}

export function moments(distribution) {
  if (distribution === null) return null
  const values = distribution.map(({ x }) => x)
  const weights = distribution.map(({ mass }) => mass)
  const mean = weightedAverage(values, weights)
  const squares = values.map((x) => (x - mean) ** 2)
  return { mean, squares, variance: weightedAverage(squares, weights) }
}
