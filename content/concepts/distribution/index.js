import empiricalDistribution from './empirical-distribution/index.js'
import quantile from './quantile/index.js'
import iqr from './iqr/index.js'
import standardDeviation from './standard-deviation/index.js'
import standardScore from './standard-score/index.js'

export const distribution = [
  empiricalDistribution,
  quantile,
  iqr,
  standardDeviation,
  standardScore,
].map((c) => ({
  ...c,
  theme: 'distribution',
  experiment: 'summary',
}))
