import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  areIndependent,
  discreteDistribution,
  eventMasses,
  moments,
  probabilityRatio,
} from '../../src/mathematics/probability.js'

const weights = [10, 20, 5, 65]
const payoffs = [0, 2, 2, 4]

test('B1: unequal outcomes, complements and normalization', () => {
  const { total, a, b, complementA } = eventMasses(weights)
  assert.deepEqual([total, a, b, complementA], [100, 30, 15, 70])
  assert.equal(probabilityRatio(a, total), 0.3)
  assert.equal(probabilityRatio(complementA, total), 0.7)
  assert.equal(eventMasses([1, 1, 1, 1]).a, 2)
  assert.equal(probabilityRatio(0, 0), null)
  assert.throws(() => eventMasses([0.5, 0, 0, 0]), RangeError)
  assert.throws(() => eventMasses([0, 0, 0, -1]), RangeError)
})

test('B2: restrict to the condition, with an undefined zero denominator', () => {
  const { both, a } = eventMasses(weights)
  assert.equal(probabilityRatio(both, a), 1 / 3)
  const zero = eventMasses([0, 0, 1, 3])
  assert.equal(probabilityRatio(zero.both, zero.a), null)
})

test('B3: independent, mutually exclusive, and zero-mass cases', () => {
  assert.equal(areIndependent(eventMasses([1, 1, 1, 1])), true)
  assert.equal(areIndependent(eventMasses(weights)), false)
  assert.equal(areIndependent(eventMasses([0, 1, 1, 2])), false)
  assert.equal(areIndependent(eventMasses([0, 0, 1, 3])), true)
  assert.equal(areIndependent(eventMasses([0, 0, 0, 0])), null)
})

test('B4: reverse the condition, including a zero prior and impossible evidence', () => {
  const { both, b } = eventMasses(weights)
  assert.equal(probabilityRatio(both, b), 2 / 3)
  const zeroPrior = eventMasses([0, 0, 1, 3])
  assert.equal(probabilityRatio(zeroPrior.both, zeroPrior.b), 0)
  const impossibleEvidence = eventMasses([0, 3, 0, 7])
  assert.equal(probabilityRatio(impossibleEvidence.both, impossibleEvidence.b), null)
})

test('B5: different outcomes can map to the same numerical value', () => {
  const changed = [0, 2, 3, 4]
  assert.deepEqual(discreteDistribution(payoffs, [1, 2, 1, 0]).map(({ x }) => x), [0, 2])
  assert.deepEqual(discreteDistribution(changed, [1, 2, 1, 0]).map(({ x }) => x), [0, 2, 3])
})

test('B6: merge repeated payoffs, omit zero mass and sum probabilities to one', () => {
  const distribution = discreteDistribution(payoffs, [1, 2, 1, 0])
  assert.deepEqual(distribution, [
    { x: 0, mass: 1, probability: 1 / 4 },
    { x: 2, mass: 3, probability: 3 / 4 },
  ])
  assert.equal(distribution.reduce((sum, item) => sum + item.probability, 0), 1)
  assert.equal(discreteDistribution(payoffs, [0, 0, 0, 0]), null)
})

test('B7: expectation uses normalized weights and need not be a possible payoff', () => {
  for (const w of [[1, 2, 1, 0], [2, 4, 2, 0]]) {
    const d = discreteDistribution(payoffs, w)
    const expected = 0 * (1 / 4) + 2 * (3 / 4)
    assert.equal(moments(d).mean, expected)
    assert.ok(d.every(({ x }) => x !== expected))
  }
})

test('B8: the same mean can have positive or zero variance', () => {
  const dispersed = moments(discreteDistribution(payoffs, [1, 1, 1, 1]))
  const constant = moments(discreteDistribution([2, 2, 2, 2], [1, 1, 1, 1]))
  assert.equal(dispersed.mean, 2)
  assert.equal(constant.mean, 2)
  assert.deepEqual(dispersed.squares, [4, 0, 4])
  assert.equal(dispersed.variance, 4 * (1 / 4) + 4 * (1 / 4))
  assert.equal(constant.variance, 0)
  assert.equal(moments(null), null)
})
