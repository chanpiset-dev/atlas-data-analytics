import assert from 'node:assert/strict'
import { test } from 'node:test'
import { eventMasses, probabilityRatio } from '../../src/mathematics/probability.js'
import {
  meanStandardError,
  pairedMoments,
  sampleMeanDistribution,
  samplingPair,
  standardizedMean,
} from '../../src/mathematics/sampling.js'

const close = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-12, actual + ' vs ' + expected)
const weights = [1, 1, 1, 0]
const x = [-1, 0, 1, 0]

test('C1: joint masses sum to their margins, and zero-marginal conditioning is undefined', () => {
  const m = eventMasses([10, 20, 5, 65])
  assert.equal(m.a, 30)
  assert.equal(m.b, 15)
  assert.equal(m.complementA, 70)
  assert.equal(m.a + m.complementA, 100)
  close(probabilityRatio(m.both, m.a), 1 / 3)
  close(probabilityRatio(m.b - m.both, m.complementA), 1 / 14)
  const zero = eventMasses([0, 0, 1, 3])
  assert.equal(probabilityRatio(zero.both, zero.a), null)
})

test('C2: zero covariance can coexist with deterministic dependence', () => {
  const y = [1, 0, 1, 0]
  const result = pairedMoments(x, y, weights)
  close(result.xStats.mean, 0)
  close(result.yStats.mean, 2 / 3)
  result.products.slice(0, 3).forEach((v, i) => close(v, [-1 / 3, 0, 1 / 3][i]))
  close(result.covariance, 0)
  close(pairedMoments(x, [-2, 0, 2, 0], weights).covariance, 4 / 3)
  assert.equal(pairedMoments(x, y, [0, 0, 0, 0]), null)
})

test('C3: correlations at both extrema and a zero-variance boundary', () => {
  close(pairedMoments(x, [-2, 0, 2, 0], weights).correlation, 1)
  close(pairedMoments(x, [2, 0, -2, 0], weights).correlation, -1)
  assert.equal(pairedMoments(x, [2, 2, 2, 2], weights).correlation, null)
})

// Enumerate labelled cards instead of applying the binomial or hypergeometric formulas.
function enumerate(n, mode) {
  const counts = new Map()
  const cards = [0, 0, 1, 1]
  function visit(available, remaining, hits) {
    if (remaining === 0) {
      counts.set(hits, (counts.get(hits) ?? 0) + 1)
      return
    }
    for (const [i, card] of available.entries()) {
      const next = mode === 'iid' ? available : available.filter((_, j) => j !== i)
      visit(next, remaining - 1, hits + card)
    }
  }
  visit(cards, n, 0)
  return counts
}

test('C4: two labelled cards under both sampling designs', () => {
  const iid = enumerate(2, 'iid')
  const without = enumerate(2, 'without')
  close(samplingPair('iid').joint, iid.get(2) / 16)
  close(samplingPair('without').joint, without.get(2) / 12)
  close(samplingPair('iid').conditional, 2 / 4)
  close(samplingPair('without').conditional, 1 / 3)
})

test('C5: sample mean PMFs agree with full enumeration and a census is constant', () => {
  for (const mode of ['iid', 'without']) {
    for (const n of [2, 4]) {
      const counts = enumerate(n, mode)
      const total = [...counts.values()].reduce((sum, c) => sum + c, 0)
      const rows = sampleMeanDistribution(n, mode)
      assert.equal(rows.length, counts.size)
      for (const { k, mean, probability } of rows) {
        close(mean, k / n)
        close(probability, counts.get(k) / total)
      }
    }
  }
  assert.deepEqual(sampleMeanDistribution(4, 'without'), [{ k: 2, mean: 0.5, probability: 1 }])
})

test('C6: standard errors agree with the enumerated variance and boundaries', () => {
  for (const mode of ['iid', 'without']) {
    for (const n of [2, 4]) {
      const counts = enumerate(n, mode)
      const entries = [...counts.entries()]
      const total = entries.reduce((sum, [, count]) => sum + count, 0)
      const variance =
        entries.reduce((sum, [k, count]) => sum + count * (k / n - 0.5) ** 2, 0) / total
      close(meanStandardError(n, mode), Math.sqrt(variance))
    }
  }
  close(meanStandardError(16, 'iid'), 1 / 8)
  assert.throws(() => meanStandardError(5, 'without'), RangeError)
})

test('C7: closed-right interval from independent combinatorial counts', () => {
  const small = standardizedMean(4)
  close(small.central, (6 + 4) / 16)
  assert.deepEqual(
    small.rows.map(({ z }) => z),
    [-2, -1, 0, 1, 2],
  )
  const medium = standardizedMean(16)
  close(medium.central, (11440 + 12870 + 11440 + 8008) / 65536)
  const large = standardizedMean(64)
  close(
    large.rows.reduce((sum, item) => sum + item.probability, 0),
    1,
  )
  close(
    large.rows.reduce((sum, item) => sum + item.z ** 2 * item.probability, 0),
    1,
  )
})
