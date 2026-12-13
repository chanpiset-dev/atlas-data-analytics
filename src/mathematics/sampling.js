import { weightedAverage } from './descriptive-expansion.js'
import { discreteDistribution, eventMasses, moments } from './probability.js'

export function pairedMoments(x, y, weights) {
  if (eventMasses(weights).total === 0) return null
  const xStats = moments(discreteDistribution(x, weights))
  const yStats = moments(discreteDistribution(y, weights))
  const products = x.map((value, i) => (value - xStats.mean) * (y[i] - yStats.mean))
  const covariance = weightedAverage(products, weights)
  const scale = Math.sqrt(xStats.variance) * Math.sqrt(yStats.variance)
  return {
    xStats,
    yStats,
    products,
    covariance,
    correlation: scale > 0 ? covariance / scale : null,
  }
}

function sampleSize(n, max) {
  if (!Number.isInteger(n) || n < 1 || n > max) throw new RangeError('標本サイズが実験の範囲外です')
}

// Model on four labelled units: two with value 1 and two with value 0.
export function samplingPair(mode) {
  if (mode === 'iid') return { joint: 1 / 4, conditional: 1 / 2, second: 1 / 2 }
  if (mode === 'without') return { joint: 1 / 6, conditional: 1 / 3, second: 1 / 2 }
  throw new RangeError('抽出方法が不明です')
}

function choose(n, k) {
  if (k < 0 || k > n) return 0
  let value = 1
  const count = Math.min(k, n - k)
  for (let j = 1; j <= count; j++) value = (value * (n - j + 1)) / j
  return value
}

export function sampleMeanDistribution(n, mode) {
  if (mode !== 'iid' && mode !== 'without') throw new RangeError('抽出方法が不明です')
  sampleSize(n, mode === 'iid' ? 64 : 4)
  const rows = []
  let binomial = 2 ** -n
  for (let k = 0; k <= n; k++) {
    const probability = mode === 'iid' ? binomial : (choose(2, k) * choose(2, n - k)) / choose(4, n)
    if (probability > 0) rows.push({ k, mean: k / n, probability })
    binomial *= (n - k) / (k + 1)
  }
  return rows
}

export function meanStandardError(n, mode) {
  if (mode !== 'iid' && mode !== 'without') throw new RangeError('抽出方法が不明です')
  sampleSize(n, mode === 'iid' ? 64 : 4)
  // Population variance is 1/4 with denominator N=4.
  const correction = mode === 'without' ? (4 - n) / 3 : 1
  return Math.sqrt(correction / (4 * n))
}

export function standardizedMean(n) {
  const root = Math.sqrt(n)
  const rows = sampleMeanDistribution(n, 'iid').map(({ k, probability }) => ({
    z: (2 * k - n) / root,
    probability,
  }))
  const central = rows
    .filter(({ z }) => z > -1 && z <= 1)
    .reduce((total, { probability }) => total + probability, 0)
  return { rows, central, binWidth: 2 / root }
}
