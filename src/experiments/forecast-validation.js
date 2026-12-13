const sales = [10, 20, 12, 22, 14, 24, 18, 21, 20]
const seasonal = { name: '1店舗・9週間の販売', sales, origin: '6', horizon: '1', period: '1' }
const constant = {
  ...seasonal,
  name: '訓練期間の販売が一定',
  sales: [12, 12, 12, 12, 12, 12, 18, 21, 20],
}
const narrow = {
  name: '3週の予測区間・案A',
  actual: [10, 20, 30],
  lower: [10, 15, 20],
  upper: [12, 22, 25],
  nominal: '80',
}
const wide = { ...narrow, name: '3週の予測区間・案B', lower: [8, 12, 10], upper: [14, 25, 27] }

export const releaseTimes = [
  { name: '第7週の販促計画', availableOn: 5 },
  { name: '第7週の確定販売数', availableOn: 7 },
]
export const forecastValidationExamples = {
  'naive-forecast': { seasonal, cycle: { ...seasonal, name: '2週周期の基準予測', period: '2' } },
  'chronological-split': {
    seasonal,
    early: { ...seasonal, name: '第4週を起点にする', origin: '4' },
  },
  'rolling-origin': {
    seasonal,
    cycle: { ...seasonal, name: '2週周期で起点を進める', period: '2' },
  },
  mase: { seasonal, constant },
  'quantile-forecast': {
    demand: {
      name: '第7週の需要シナリオ',
      scenarios: [10, 20, 30, 40],
      weights: [2, 3, 4, 1],
      percentile: '80',
    },
  },
  'pinball-loss': {
    under: { name: '実績が予測を上回る', observed: 20, prediction: 10, percentile: '80' },
    over: { name: '予測が実績を上回る', observed: 20, prediction: 30, percentile: '80' },
  },
  'interval-coverage': { narrow, wide },
  'interval-score': { narrow, wide },
}
