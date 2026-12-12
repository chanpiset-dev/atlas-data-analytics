import assert from 'node:assert/strict'
import { test } from 'node:test'
import { metrics, variance, sum, comparePair } from '../../src/mathematics/metrics.js'
import { examples, transformValues, commonPrediction } from '../../src/experiments/scenarios.js'
import { comparisons } from '../../content/concepts/forecasting/index.js'
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9)
function* triples(lo, hi) {
  for (let i = lo; i <= hi; i++)
    for (let j = lo; j <= hi; j++) for (let k = lo; k <= hi; k++) yield [i, j, k]
}
test('M3, A2/A3, R2/R3: both decompositions and three equality tests on 9261 triples', () => {
  for (const e of triples(-10, 10)) {
    const m = metrics(
      [10, 10, 10],
      e.map((v) => 10 - v),
    )
    for (const x of [m.e, m.abs]) {
      const D = 3 * sum(m.sq) - sum(x) ** 2
      assert.equal(3 * D, sum(x.map((v) => (3 * v - sum(x)) ** 2)))
      assert.equal(
        D === 0,
        x.every((v) => v === x[0]),
      )
      close(D / 9, variance(x))
      close(m.rmse ** 2, (sum(x) / 3) ** 2 + variance(x))
    }
    assert.equal(Math.abs(sum(e)) === sum(m.abs), Math.min(...e) >= 0 || Math.max(...e) <= 0)
  }
})
test('W1/W5/W6: cross-multiplied difference and rank reversal on 27000 triples', () => {
  for (const y of triples(1, 5))
    for (const f of triples(0, 5)) {
      const m = metrics(y, f),
        Y = sum(y),
        d = y[0] * y[1] * y[2]
      const numer = y.map((v, i) => m.abs[i] * (d / v))
      const difference = sum(numer.map((u, i) => (3 * y[i] - Y) * u))
      assert.equal(3 * d * sum(m.abs) - Y * sum(numer), difference)
      close(m.wape - m.mape, (100 * difference) / (3 * Y * d))
      close(m.wape, (300 * m.mae) / Y)
    }
  const { actual, models } = comparisons['model-ranking']
  const [a, b] = models.map(([, ...forecast]) => comparePair(actual, forecast))
  assert.equal(a.mape, 15)
  assert.equal(b.mape, 22.5)
  close(a.wape, 2100 / 110)
  close(b.wape, 900 / 110)
  const m = metrics(...examples['率の一致'])
  close(m.mape, m.wape)
})
test('E2/E3, W4, A4/R4: admissibility, zero volume and common forecasts', () => {
  for (const [op, limit, expected] of [
    ['ten', 999, 9990],
    ['shift', 9989, 9999],
  ]) {
    assert.deepEqual(transformValues([limit], op), [expected])
    assert.equal(transformValues([0, limit + 1], op), null)
  }
  const zero = metrics(...examples['実績ゼロ'])
  assert.equal(zero.mape, null)
  close(zero.contributions[0], 2000 / 140)
  close(zero.wape, 3000 / 140)
  for (let q = 0; q <= 100; q++) {
    const m = metrics(...commonPrediction(q))
    assert.equal(m.mae === 30, q === 40)
    close(m.rmse ** 2, 1400 + (50 - q) ** 2)
  }
})
