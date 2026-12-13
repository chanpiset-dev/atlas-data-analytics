import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  availableAt,
  forecastAt,
  forecastQuantile,
  intervalEvaluation,
  mase,
  pinballLoss,
  rollingOrigins,
  seasonalNaive,
  timeSplit,
} from '../../src/mathematics/forecast-validation.js'

const sales = [10, 20, 12, 22, 14, 24, 18, 21, 20]
const shrink = (actual, lower, upper) =>
  actual.map((y, i) => ({ actual: y, lower: lower[i], upper: upper[i] }))
const close = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-12, actual + ' vs ' + expected)

test('D1: direct last-cycle forecasts, sign convention, and missing history', () => {
  const history = [10, 20, 12, 22, 14, 24]
  assert.deepEqual(
    [1, 2, 3].map((h) => seasonalNaive(history, h)),
    [24, 24, 24],
  )
  assert.deepEqual(
    [1, 2, 3].map((h) => seasonalNaive(history, h, 2)),
    [14, 24, 14],
  )
  assert.equal(seasonalNaive([10], 1, 2), null)
  assert.deepEqual(forecastAt(sales, 6, 1, 2), {
    origin: 6,
    target: 7,
    actual: 18,
    prediction: 14,
    error: 4,
  })
  assert.equal(forecastAt(sales, 6, 1).error, -6)
})

test('D2: chronological separation and release dates prevent leakage', () => {
  assert.deepEqual(timeSplit(sales, 6), { train: [10, 20, 12, 22, 14, 24], test: [18, 21, 20] })
  const schedule = { name: 'plan for week 7', availableOn: 5 }
  const actual = { name: 'actual for week 7', availableOn: 7 }
  assert.deepEqual(availableAt([schedule, actual], 4), [])
  assert.deepEqual(availableAt([schedule, actual], 5), [schedule])
  assert.deepEqual(availableAt([schedule, actual], 6), [schedule])
  assert.throws(() => timeSplit(sales, 9), RangeError)
  assert.throws(() => forecastAt(sales, 6, 4), RangeError)
  const revision = sales.map((y, i) => (i >= 6 ? y + 999 : y))
  assert.equal(forecastAt(revision, 6, 1).prediction, 24)
})

test('D3: forecast targets and MAE are calculated separately by horizon', () => {
  const one = rollingOrigins(sales, [4, 5, 6], 1)
  const two = rollingOrigins(sales, [4, 5, 6], 2)
  assert.deepEqual(
    one.rows.map((r) => r.target),
    [5, 6, 7],
  )
  assert.deepEqual(
    one.rows.map((r) => r.error),
    [-8, 10, -6],
  )
  assert.equal(one.mae, 8)
  assert.deepEqual(
    two.rows.map((r) => r.target),
    [6, 7, 8],
  )
  assert.deepEqual(
    two.rows.map((r) => r.error),
    [2, 4, -3],
  )
  assert.equal(two.mae, 3)
  assert.equal(rollingOrigins(sales, [4, 5, 6], 1, 6).mae, null)
})

test('D4: training-only scale, seasonal lag, constant and insufficient history', () => {
  const train = [10, 20, 12, 22, 14, 24]
  const errors = [-6, -3, -4]
  const ordinary = mase(train, errors, 1)
  assert.equal(ordinary.scale, 46 / 5)
  assert.equal(ordinary.mae, 13 / 3)
  close(ordinary.value, 65 / 138)
  assert.equal(mase(train, [99, 99, 99], 1).scale, 46 / 5)
  assert.equal(mase(train, errors, 2).scale, 2)
  close(mase(train, errors, 2).value, 13 / 6)
  assert.equal(mase([12, 12, 12], [6], 1).value, null)
  assert.equal(mase(train, errors, 6).value, null)
  assert.equal(mase(train, [], 1).value, null)
})

test('D5: inverse of a discrete predictive distribution including an exact jump', () => {
  const y = [10, 20, 30, 40]
  const w = [2, 3, 4, 1]
  assert.equal(forecastQuantile(y, w, 80).value, 30)
  assert.equal(forecastQuantile(y, w, 50).value, 20)
  assert.equal(forecastQuantile(y, w, 51).value, 30)
  assert.equal(forecastQuantile(y, w, 90).value, 30)
  assert.equal(forecastQuantile([10, 20, 20, 40], w, 90).value, 20)
  assert.equal(forecastQuantile(y, [0, 0, 0, 0], 80), null)
})

test('D6: positive and negative error, tie, and quantile optimum', () => {
  close(pinballLoss(10, 0.8), 8)
  close(pinballLoss(-10, 0.8), 2)
  assert.equal(pinballLoss(0, 0.8), 0)
  const risks = [10, 20, 30, 40].map((q) =>
    [10, 20, 30, 40].reduce(
      (risk, y, i) => risk + [0.2, 0.3, 0.4, 0.1][i] * pinballLoss(y - q, 0.8),
      0,
    ),
  )
  assert.equal(risks.indexOf(Math.min(...risks)), 2)
  assert.equal(pinballLoss(20 - 15, 0.5) + pinballLoss(10 - 15, 0.5), 5)
})

test('D7: closed endpoints, zero width and invalid or empty intervals', () => {
  const edge = intervalEvaluation(shrink([10, 20, 30], [10, 15, 30], [12, 20, 30]), 0.2)
  assert.equal(edge.countCovered, 3)
  const a = intervalEvaluation(shrink([10, 20, 30], [10, 15, 20], [12, 22, 25]), 0.2)
  assert.deepEqual(
    a.scored.map(({ inside }) => inside),
    [true, true, false],
  )
  assert.equal(intervalEvaluation([{ actual: 10, lower: 12, upper: 9 }], 0.2), null)
  assert.equal(intervalEvaluation([], 0.2), null)
})

test('D8: both tails, equal coverage with different scores, and quantile decomposition', () => {
  const a = intervalEvaluation(shrink([10, 20, 30], [10, 15, 20], [12, 22, 25]), 0.2)
  const b = intervalEvaluation(shrink([10, 20, 30], [8, 12, 10], [14, 25, 27]), 0.2)
  assert.equal(a.countCovered, b.countCovered)
  assert.equal(a.meanScore, 64 / 3)
  assert.equal(b.meanScore, 22)
  const tails = intervalEvaluation(shrink([7, 23, 10], [10, 10, 10], [20, 20, 20]), 0.2)
  assert.deepEqual(
    tails.scored.map(({ score }) => score),
    [40, 40, 10],
  )
  for (const { actual, lower, upper, score } of tails.scored)
    close(score, 10 * (pinballLoss(actual - lower, 0.1) + pinballLoss(actual - upper, 0.9)))
})
