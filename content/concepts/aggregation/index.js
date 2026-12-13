import weightedMean from './weighted-mean/index.js'
import aggregationGrain from './aggregation-grain/index.js'

export const aggregation = [weightedMean, aggregationGrain].map((c) => ({
  ...c,
  theme: 'aggregation',
  experiment: 'summary',
}))
