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
export const layout = { ...forecasting, ...descriptive, ...aggregation, ...distribution }
export const themes = {
  forecasting: { label: '予測評価', title: '予測のずれを測る', layout: forecasting },
  descriptive: { label: '記述統計', title: 'データを一つの数で表す', layout: descriptive },
  aggregation: { label: '集計と重み', title: 'どの単位でまとめるか', layout: aggregation },
  distribution: { label: '記述分布', title: '順位と散らばりを測る', layout: distribution },
}
