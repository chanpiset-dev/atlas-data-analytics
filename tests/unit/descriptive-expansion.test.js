import assert from 'node:assert/strict'
import { test } from 'node:test'
import { describe } from '../../src/mathematics/descriptive.js'
import {
  aggregateErrors,
  empiricalCount,
  empiricalQuantile,
  spreadSummary,
  weightedAverage,
} from '../../src/mathematics/descriptive-expansion.js'

const close = (value, expected) =>
  assert.ok(Math.abs(value - expected) < 1e-10, value + ' vs ' + expected)
const order = (...values) => describe(values).order

test('A1: weighted sum by hand, scaling, equal weights and zero weights', () => {
  const x = [10, 40, 100]
  assert.equal(weightedAverage(x, [1, 1, 3]), 350 / 5)
  assert.equal(weightedAverage(x, [2, 2, 6]), 700 / 10)
  assert.equal(weightedAverage(x, [2, 2, 2]), 150 / 3)
  assert.equal(weightedAverage(x, [0, 1, 0]), 40)
  assert.equal(weightedAverage(x, [0, 0, 0]), null)
  assert.throws(() => weightedAverage(x, [1, -1, 2]), RangeError)
})

test('A2: signed net and absolute sums at each aggregation grain', () => {
  const rows = [
    { product: 'A', week: '1', actual: 30, forecast: 20 },
    { product: 'A', week: '2', actual: 20, forecast: 10 },
    { product: 'B', week: '1', actual: 10, forecast: 20 },
    { product: 'B', week: '2', actual: 10, forecast: 20 },
  ]
  for (const [grain, expected] of Object.entries({
    cell: [10, 10, -10, -10],
    product: [20, -20],
    week: [0, 0],
    total: [0],
  }))
    assert.deepEqual(
      aggregateErrors(rows, grain).map((g) => g.error),
      expected,
    )
  assert.deepEqual(aggregateErrors([], 'cell'), [])
  assert.throws(() => aggregateErrors([...rows, rows[0]], 'week'), RangeError)
  assert.throws(() => aggregateErrors(rows, 'invalid'), RangeError)
})

test('A3: cumulative count includes both copies at the threshold', () => {
  const x = order(40, 100, 40, 10)
  for (const [t, count] of [
    [9, 0],
    [39, 1],
    [40, 3],
    [99, 3],
    [100, 4],
  ])
    assert.equal(empiricalCount(x, t), count)
})

test('A4: inverse ECDF at exact jumps, ties, and endpoints', () => {
  const x = order(10, 40, 60, 100)
  assert.equal(empiricalQuantile(x, 0.5), 40)
  assert.equal(describe([10, 40, 60, 100]).median, 50)
  assert.equal(empiricalQuantile(x, 0.5001), 60)
  assert.equal(empiricalQuantile(x, 1), 100)
  assert.equal(empiricalQuantile(order(10, 40, 40, 100), 0.75), 40)
  assert.equal(empiricalQuantile(order(...Array.from({ length: 100 }, (_, i) => i + 1)), 0.14), 14)
  assert.equal(empiricalQuantile([], 0.5), null)
  assert.throws(() => empiricalQuantile(x, 0), RangeError)
})

test('A5: quartile width, extreme observation and one observation', () => {
  for (const [x, width] of [
    [order(10, 40, 60, 100), 50],
    [order(10, 40, 60, 200), 50],
    [order(7), 0],
  ])
    assert.equal(empiricalQuantile(x, 0.75) - empiricalQuantile(x, 0.25), width)
})

test('A6: population descriptive deviation in dozens and pieces', () => {
  const dozens = spreadSummary([2, 2, 8])
  const pieces = spreadSummary([24, 24, 96])
  assert.equal(dozens.variance, (4 + 4 + 16) / 3)
  close(dozens.sd, Math.sqrt(8))
  assert.equal(pieces.variance, (576 + 576 + 2304) / 3)
  close(pieces.sd, 12 * Math.sqrt(8))
  assert.equal(spreadSummary([7]).sd, 0)
  assert.equal(spreadSummary([]), null)
})

test('A7: standardized negative and positive deviations, affine invariance and constant data', () => {
  const expected = 2 / Math.sqrt(8 / 3)
  const { scores } = spreadSummary([2, 4, 6])
  close(scores[0], -expected)
  assert.equal(scores[1], 0)
  close(scores[2], expected)
  close(spreadSummary([29, 53, 77]).scores[2], expected)
  assert.deepEqual(spreadSummary([4, 4, 4]).scores, [null, null, null])
})
