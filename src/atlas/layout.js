// Positions are percentages, independent of the lesson order.
const forecasting = {
  error: { color: '#66e8d3', x: 16, y: 42, path: 'M4 24H36M10 30V9H16V30M24 14V34H30V14' },
  me: {
    color: '#66e8d3',
    x: 46,
    y: 12,
    path: 'M4 20H36M8 17V8H13V17M18 23V33H23V23M28 17V12H33V17',
  },
  mae: { color: '#ffca80', x: 49, y: 44, path: 'M5 6L20 33L35 6M5 33H35' },
  rmse: { color: '#ffca80', x: 40, y: 77, path: 'M4 6Q20 61 36 6M5 33H35' },
  mape: {
    color: '#bea5ff',
    x: 80,
    y: 24,
    path: 'M8 33L32 7M15 11a4 4 0 1 1-8 0a4 4 0 1 1 8 0M33 29a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
  },
  wape: { color: '#bea5ff', x: 78, y: 70, path: 'M6 32V24H11V32ZM17 32V16H22V32ZM28 32V7H33V32Z' },
}

const descriptive = {
  mean: {
    color: '#66e8d3',
    x: 50,
    y: 18,
    path: 'M4 21H36M20 21L13 33H27ZM9 10V17M17 5V17M31 12V17',
  },
  median: {
    color: '#ffca80',
    x: 22,
    y: 63,
    path: 'M3 21H37M5 18V24M11 16V26M20 5V35M29 16V26M35 18V24',
  },
  variance: {
    color: '#bea5ff',
    x: 78,
    y: 63,
    path: 'M3 30H37M5 10H25V30H5ZM27 22H35V30H27ZM15 5V8',
  },
}
const aggregation = {
  'weighted-mean': { color: '#66e8d3', x: 26, y: 42, path: 'M5 29H35M11 29V15M20 29V10M29 29V4' },
  'aggregation-grain': { color: '#ffca80', x: 75, y: 60, path: 'M7 7H33V33H7ZM7 20H33M20 7V33' },
}
const distribution = {
  'empirical-distribution': { color: '#66e8d3', x: 26, y: 16, path: 'M5 33H14V24H24V15H35V7' },
  quantile: { color: '#bea5ff', x: 74, y: 16, path: 'M6 29H34M22 29V9M18 13L22 9L26 13' },
  iqr: { color: '#ffca80', x: 74, y: 53, path: 'M4 20H36M12 11H28V29H12Z' },
  'standard-deviation': { color: '#66e8d3', x: 26, y: 53, path: 'M4 30H36M12 18V32M20 8V32M28 18V32' },
  'standard-score': { color: '#bea5ff', x: 46, y: 84, path: 'M5 21H35M20 11V31M31 16V26' },
}
const probability = {
  'event-probability': { color: '#66e8d3', x: 25, y: 9, path: 'M5 8H35V32H5ZM11 15H19V25H11Z' },
  'conditional-probability': { color: '#bea5ff', x: 75, y: 9, path: 'M5 8H35V32H5ZM11 15H29V25H11ZM20 15V25' },
  'event-independence': { color: '#ffca80', x: 25, y: 33, path: 'M5 13H15V27H5ZM25 13H35V27H25Z' },
  'bayes-theorem': { color: '#bea5ff', x: 75, y: 33, path: 'M7 14H33M28 9L33 14L28 19M33 26H7M12 21L7 26L12 31' },
  'random-variable': { color: '#66e8d3', x: 25, y: 57, path: 'M6 11H13M6 29H13M14 11L28 20M14 29L28 20M27 15L32 20L27 25' },
  'discrete-distribution': { color: '#bea5ff', x: 75, y: 57, path: 'M5 30H35M10 30V22H15V30M20 30V8H25V30M29 30V18H34V30' },
  expectation: { color: '#66e8d3', x: 25, y: 81, path: 'M5 21H35M22 19L17 30H27Z' },
  'distribution-variance': { color: '#ffca80', x: 75, y: 81, path: 'M5 28H35M10 22V29M20 7V29M30 16V29' },
}
const sampling = {
  'joint-distribution': { color: '#66e8d3', x: 25, y: 9, path: 'M7 7H33V33H7ZM7 20H33M20 7V33' },
  covariance: { color: '#bea5ff', x: 25, y: 33, path: 'M7 31L31 7M7 26V31H12M26 7H31V12' },
  'pearson-correlation': { color: '#ffca80', x: 25, y: 57, path: 'M8 30L32 10M11 22H16M21 17H26' },
  'random-sample': { color: '#66e8d3', x: 75, y: 9, path: 'M6 7H23V24H6ZM17 16H34V33H17Z' },
  'sampling-distribution': { color: '#bea5ff', x: 75, y: 33, path: 'M5 32H35M9 32V23H15V32M17 32V11H23V32M25 32V23H31V32' },
  'standard-error': { color: '#66e8d3', x: 75, y: 57, path: 'M6 20H34M10 13V27M20 8V32M30 13V27' },
  'central-limit-theorem': { color: '#bea5ff', x: 48, y: 81, path: 'M5 31C13 31 13 8 20 8S27 31 35 31' },
}
const forecastValidation = {
  'naive-forecast': { color: '#66e8d3', x: 25, y: 9, path: 'M5 29L13 24L20 16H35M22 11V33' },
  'chronological-split': { color: '#66e8d3', x: 25, y: 33, path: 'M5 20H35M20 7V33M8 16V24M30 16V24' },
  'rolling-origin': { color: '#bea5ff', x: 25, y: 57, path: 'M5 12H24M9 20H29M13 28H34M29 23L34 28L29 33' },
  mase: { color: '#ffca80', x: 25, y: 81, path: 'M8 20H32M12 8H28M10 31H30' },
  'quantile-forecast': { color: '#66e8d3', x: 75, y: 9, path: 'M5 31H14V25H23V16H34V8M23 32V19' },
  'pinball-loss': { color: '#bea5ff', x: 75, y: 33, path: 'M5 19L19 32L35 5M19 9V34' },
  'interval-coverage': { color: '#66e8d3', x: 75, y: 57, path: 'M8 10H12M8 10V30H12M32 10H28M32 10V30H28M20 17V23' },
  'interval-score': { color: '#ffca80', x: 75, y: 81, path: 'M5 9L14 27H26L35 9M14 27V34M26 27V34' },
}
export const layout = { ...forecasting, ...descriptive, ...aggregation, ...distribution, ...probability, ...sampling, ...forecastValidation }
export const themes = {
  forecasting: { label: '予測評価', title: '予測のずれを測る', layout: forecasting },
  descriptive: { label: '記述統計', title: 'データを一つの数で表す', layout: descriptive },
  aggregation: { label: '集計と重み', title: 'どの単位でまとめるか', layout: aggregation },
  distribution: { label: '記述分布', title: '順位と散らばりを測る', layout: distribution },
  probability: { label: '確率の基礎', title: '結果と起こりやすさを扱う', layout: probability },
  sampling: { label: '同時分布と標本', title: '変数の関係と標本平均のばらつき', layout: sampling },
  'forecast-validation': { label: '時系列と分布予測の評価', title: '情報の時点と予測の不確実性を評価する', layout: forecastValidation },
}
