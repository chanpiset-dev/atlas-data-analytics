import { test } from 'node:test'
import assert from 'node:assert/strict'
import { population, simulateMeans, customDistribution } from '../../src/mathematics/mean-simulation.js'

test('Known population moments and reproducible IID sample means', () => {
  const binary = population('binary')
  assert.equal(binary.mean, 0.2)
  assert.ok(Math.abs(binary.sd - 0.4) < 1e-12)
  assert.equal(population('exponential').mean, 1)
  assert.equal(population('uniform').mean, 0.5)
  assert.equal(population('custom', { ...customDistribution, weights: [0, 0, 0] }), null)
  assert.equal(population('custom', { ...customDistribution, weights: [1, 0, 0] }).sd, 0)
  const a = simulateMeans(population('exponential'), 4096, 128)
  assert.deepEqual(a[0], simulateMeans(population('exponential'), 4096, 1)[0])
  const moments = (values) => [1, 2, 3].map((k) => values.reduce((sum, v) => sum + v ** k, 0) / values.length)
  const start = moments(a[0]), end = moments(a[127])
  assert.ok(Math.abs(end[0]) < 0.08 && Math.abs(end[1] - 1) < 0.1)
  assert.ok(start[2] > 1.5 && Math.abs(end[2]) < 0.45)
})
