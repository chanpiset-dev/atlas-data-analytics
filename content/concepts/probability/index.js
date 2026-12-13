import eventProbability from './event-probability/index.js'
import conditionalProbability from './conditional-probability/index.js'
import eventIndependence from './event-independence/index.js'
import bayesTheorem from './bayes-theorem/index.js'
import randomVariable from './random-variable/index.js'
import discreteDistribution from './discrete-distribution/index.js'
import expectation from './expectation/index.js'
import distributionVariance from './distribution-variance/index.js'

export const probability = [
  eventProbability,
  conditionalProbability,
  eventIndependence,
  bayesTheorem,
  randomVariable,
  discreteDistribution,
  expectation,
  distributionVariance,
].map((c) => ({
  ...c,
  theme: 'probability',
  experiment: 'summary',
}))
