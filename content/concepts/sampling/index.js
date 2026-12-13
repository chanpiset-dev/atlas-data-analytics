import jointDistribution from './joint-distribution/index.js'
import covariance from './covariance/index.js'
import pearsonCorrelation from './pearson-correlation/index.js'
import randomSample from './random-sample/index.js'
import samplingDistribution from './sampling-distribution/index.js'
import standardError from './standard-error/index.js'
import centralLimitTheorem from './central-limit-theorem/index.js'

export const sampling = [
  jointDistribution,
  covariance,
  pearsonCorrelation,
  randomSample,
  samplingDistribution,
  standardError,
  centralLimitTheorem,
].map((c) => ({
  ...c,
  theme: 'sampling',
  experiment: 'summary',
}))
