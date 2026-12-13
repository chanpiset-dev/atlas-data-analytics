import { sets } from './series.js'

const values = sets.even.values
export const expansionExamples = {
  'weighted-mean': {
    sales: { name: '同じ実績・異なる重み', values: sets.sales.values, weights: [1, 1, 3] },
    equal: { name: '全件が同じ重み', values: sets.sales.values, weights: [2, 2, 2] },
  },
  'aggregation-grain': {
    crossing: {
      name: '商品2件 × 週2件',
      actual: [30, 20, 10, 10],
      forecast: [20, 10, 20, 20],
    },
  },
  'empirical-distribution': {
    ties: { name: '同じ値がある4件', values: [10, 40, 40, 100], threshold: 40 },
    distinct: { name: '異なる4件', values, threshold: 40 },
  },
  quantile: {
    distinct: { name: '異なる4件', values, percentile: 50 },
    ties: { name: '同じ値がある4件', values: [10, 40, 40, 100], percentile: 75 },
  },
  iqr: {
    distinct: { name: '異なる4件', values },
    wide: { name: '中央の間隔が広い4件', values: [10, 20, 80, 100] },
  },
  'standard-deviation': {
    spread: { name: '3店舗の販売（ダース）', values: [2, 2, 8], scale: 1 },
    constant: { name: '同じ販売量（ダース）', values: [4, 4, 4], scale: 1 },
  },
  'standard-score': {
    spread: { name: '3店舗の販売', values: [2, 4, 6], row: 3 },
    constant: { name: '同じ販売量', values: [4, 4, 4], row: 3 },
  },
}
