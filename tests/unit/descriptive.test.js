import assert from 'node:assert/strict'
import { test } from 'node:test'
import { describe } from '../../src/mathematics/descriptive.js'
import { copySeries } from '../../src/experiments/series.js'
import { metrics } from '../../src/mathematics/metrics.js'
import { bridges } from '../../content/relations/descriptive.js'
test('Finite data, order identities and exact boundary cases', () => {
  assert.equal(describe([]), null)
  assert.throws(() => describe([NaN]))
  for (const [x, a, b, v] of [
    [[10, 40, 100], 50, 40, 1400],
    [[10, 40, 160], 70, 40, 4200],
    [[10, 40, 0], 50 / 3, 10, 2600 / 9],
    [[10, 40, 60, 100], 52.5, 50, 1068.75],
    [[7], 7, 7, 0],
    [[-10, 10, 0], 0, 0, 200 / 3],
    [[10, 10, 10], 10, 10, 0],
    [[0, 0, 30], 10, 0, 200],
    [[-9999, 9999], 0, 0, 99980001],
  ]) {
    const m = describe(x)
    assert.equal(m.mean, a)
    assert.equal(m.median, b)
    assert.ok(Math.abs(m.variance - v) < 1e-8, JSON.stringify([x, m.variance, v]))
    assert.ok(Math.abs(m.variance + a * a - x.reduce((t, y) => t + y * y, 0) / x.length) < 1e-7)
  }
  assert.deepEqual(
    describe([100, 10, 10, 30]).order.map((row) => row.i),
    [1, 2, 3, 0],
  )
})
test('Bridges copy the intended quantity, including independent mini-experiments', () => {
  const m = metrics([10, 40, 100], [20, 30, 100])
  const expected = {
    'mae/A2': [10, 10, 0],
    'rmse/R2': [-10, 10, 0],
    'error/E1': [-10, 10, 0],
    'me/M1': [-10, 10, 0],
  }
  for (const b of bridges) {
    const s = copySeries(b.field, m)
    assert.deepEqual(s.values, expected[b.source] || [10, 40, 100])
    assert.notEqual(s.values, m[b.field])
  }
  assert.equal(copySeries('y', null), null)
  for (let j = 0; j <= 10; j++) {
    const d = describe(copySeries('abs', null, { level: j }).values)
    assert.equal(d.mean, 10)
    assert.equal(d.variance, 2 * j * j)
  }
  assert.deepEqual(copySeries('e', null, { reverse: true }).values, [-10, 10, 10])
})
