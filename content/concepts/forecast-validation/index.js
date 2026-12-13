import naiveForecast from './naive-forecast/index.js'
import chronologicalSplit from './chronological-split/index.js'
import rollingOrigin from './rolling-origin/index.js'
import mase from './mase/index.js'
import quantileForecast from './quantile-forecast/index.js'
import pinballLoss from './pinball-loss/index.js'
import intervalCoverage from './interval-coverage/index.js'
import intervalScore from './interval-score/index.js'

export const forecastValidation = [
  naiveForecast,
  chronologicalSplit,
  rollingOrigin,
  mase,
  quantileForecast,
  pinballLoss,
  intervalCoverage,
  intervalScore,
].map((c) => ({
  ...c,
  theme: 'forecast-validation',
  experiment: 'summary',
}))
