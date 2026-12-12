import assert from 'node:assert/strict'
import { test } from 'node:test'
import { metrics } from '../../src/mathematics/metrics.js'
import { allocation } from '../../src/experiments/scenarios.js'
import { cases } from '../cases.js'
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' vs ' + y)
test('Forecasts, bounds, scale and signed variance (' + cases.length + ' cases)', () => {
  for (const [y, f] of cases) {
    const m = metrics(y, f),
      d = y.map((n, i) => n - f[i]),
      [a, b, c] = d,
      t = y[0] + y[1] + y[2]
    close(m.error, a)
    close(m.me, (a + b + c) / 3)
    close(m.mae, (Math.abs(a) + Math.abs(b) + Math.abs(c)) / 3)
    close(m.rmse, Math.hypot(a, b, c) / Math.sqrt(3))
    close(m.rmse ** 2, m.me ** 2 + d.reduce((s, v) => s + (v - m.me) ** 2, 0) / 3)
    assert.ok(Math.abs(m.me) <= m.mae + 1e-10 && m.mae <= m.rmse + 1e-10)
    assert.equal(
      Math.abs(m.mae - m.rmse) < 1e-10,
      d.every((v) => Math.abs(v) === Math.abs(a)),
    )
    if (!t) assert.equal(m.wape, null)
    else close(m.wape, (300 * m.mae) / t)
    if (y.includes(0)) assert.equal(m.mape, null)
    else {
      const rates = y.map((n, i) => 100 * Math.abs(1 - f[i] / n))
      close(m.mape, (rates[0] + rates[1] + rates[2]) / 3)
      close(
        m.wape,
        rates.reduce((s, r, i) => s + (r * y[i]) / t, 0),
      )
    }
    if (Math.max(...y, ...f) < 1000) {
      const x = metrics(
        y.map((n) => 10 * n),
        f.map((n) => 10 * n),
      )
      for (const k of ['me', 'mae', 'rmse']) close(x[k], 10 * m[k])
      for (const k of ['mape', 'wape']) m[k] === null ? assert.equal(x[k], null) : close(x[k], m[k])
    }
  }
  for (const bad of [-1, 1.5, NaN, 10000]) assert.throws(() => metrics([bad, 0, 0], [0, 0, 0]))
})
test('Fixed MAE across 11 allocations', () => {
  for (let t = 0; t <= 10; t++) {
    const m = metrics(...allocation(t))
    close(m.mae, 10)
    close(m.rmse, Math.sqrt(100 + 2 * t * t))
  }
})
