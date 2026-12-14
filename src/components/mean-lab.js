import { fmt } from '../core/format.js'
import { population, simulateMeans, repetitions, maxSize } from '../mathematics/mean-simulation.js'
import { block, dot, line, plot, trace } from '../visualizations/learning.js'

const normal = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI)
const modelNames = {
  binary: '0・1（1が20%）',
  exponential: '指数分布（右裾が長い）',
  uniform: '一様分布（0〜1）',
  custom: '離散分布を編集',
}
let recentKey, recentMeans

export function meanSizeField(s) {
  return `<label class="sample-slider">標本サイズ <output>${s.size}</output><input aria-label="標本サイズ" type="range"
    min="1" max="${maxSize}" step="1" data-field="size" value="${s.size}"></label>`
}

export function meanFields(s, input, select, includeSize = true) {
  const custom = s.distribution === 'custom'
  return select('母集団分布', 'distribution', s.distribution, modelNames) +
    (custom ? `<details><summary>離散分布の値と重みを編集</summary>
      <div class="series-fields">${s.values.map((v, i) => input('値 ' + (i + 1), 'values', v, -10, 10, i)).join('')}</div>
      <div class="series-fields">${s.weights.map((v, i) => input('重み ' + (i + 1), 'weights', v, 0, 20, i)).join('')}</div>
    </details>` : '') +
    (includeSize ? meanSizeField(s) : '') +
    `<div class="playback"><button type="button" data-play>再生</button>
      <button type="button" data-pause disabled>一時停止</button><button type="button" data-restart>最初に戻す</button></div>`
}

function parentPlot(kind, model) {
  const points = model.points
  const xRange = points
    ? [points[0][0] - 0.35, points.at(-1)[0] + 0.35]
    : kind === 'uniform' ? [-0.2, 1.2] : [0, 5]
  return plot({
    xRange, yRange: [0, 1.05], xTicks: points ? points.map(([v]) => v) : kind === 'uniform' ? [0, 0.5, 1] : [0, 1, 2, 3, 4, 5],
    yTicks: [0, 0.5, 1], xLabel: '観測値', yLabel: points ? '確率' : '確率密度',
    title: '1回に得られる観測値の分布',
    note: points ? '点の高さが、その値を取る確率。' : '区間の確率は、曲線と横軸に囲まれた面積。',
  }, (x, y) => points
    ? points.map(([v, p]) => line(x(v), y(0), x(v), y(p), 'interval') + dot(x(v), y(p))).join('')
    : trace((kind === 'uniform' ? [[-0.2, 0], [0, 0], [0, 1], [1, 1], [1, 0], [1.2, 0]]
      : Array.from({ length: 61 }, (_, i) => [i / 12, Math.exp(-i / 12)])).map(([v, p]) => [x(v), y(p)]), 'actual'))
}

function binIndex(z) {
  return z >= -4 && z < 4 ? Math.min(24, Math.floor((z + 4) / 0.32)) : -1
}

export function meanComparison() {
  const sizes = [1, 64]
  const means = simulateMeans(population('exponential'), repetitions, sizes.at(-1))
  const densities = sizes.map((n) => {
    const bins = Array(25).fill(0)
    for (const z of means[n - 1]) {
      const i = binIndex(z)
      if (i >= 0) bins[i]++
    }
    return bins.map((count, i) => [-4 + (i + 0.5) * 0.32, count / (repetitions * 0.32)])
  })
  return plot({
    xRange: [-4, 4], yRange: [0, 1], xTicks: [-4, -2, 0, 2, 4], yTicks: [0, 0.5, 1],
    xLabel: '標準化した標本平均', yLabel: '密度',
    title: '同じ母集団から1個ずつ取る場合と、64個ずつ取る場合',
    note: '紫の破線は1個、緑の実線は64個、金色は標準正規分布。指数分布から抽出を繰り返し、毎回の平均を標準化して比べています。',
  }, (x, y) => densities.map((points, i) =>
    trace(points.map(([z, d]) => [x(z), y(d)]), i ? 'actual' : 'entry-small-sample')).join('') +
    trace(Array.from({ length: 81 }, (_, i) => [x(-4 + i / 10), y(normal(-4 + i / 10))]), 'reference'))
}

export function meanResult(s, compact = false) {
  const model = population(s.distribution, s)
  const caption = '区間 −1 < Z ≤ 1 の確率'
  if (!model || !model.sd) return {
    value: '定義不可', caption, rows: [['条件', '結果'], ['母分散', model ? '0' : '未定義']],
    steps: ['異なる少なくとも2値に正の重みを置くと、標本平均を標準化できます。'],
  }
  const modelKey = JSON.stringify([s.distribution, s.values, s.weights])
  if (recentKey !== modelKey) {
    recentMeans = simulateMeans(model)
    recentKey = modelKey
  }
  const values = recentMeans[Number(s.size) - 1]
  const bins = Array(25).fill(0)
  let central = 0, outside = 0
  for (const z of values) {
    if (z > -1 && z <= 1) central++
    const i = binIndex(z)
    if (i < 0) outside++
    else bins[i]++
  }
  const pct = fmt(100 * central / repetitions) + '%'
  const density = bins.map((n) => n / (repetitions * 0.32))
  const ymax = Math.max(1, Math.ceil(Math.max(...density) * 2) / 2)
  const histogram = plot({
    xRange: [-4, 4], yRange: [0, ymax], xTicks: [-4, -2, 0, 2, 4],
    yTicks: [0, ymax / 2, ymax], xLabel: '標準化した標本平均 Z', yLabel: '密度',
    title: '標本を取り直して得た平均の分布',
    note: compact
      ? '水色の棒は、抽出を4,096回繰り返して得た標準化済みの平均。金色は標準正規分布の密度。'
      : '水色はシミュレーション（4,096標本）。金色は標準正規分布の密度。横軸を固定し、縦軸は棒の高さに合わせる。',
  }, (x, y) => density.map((d, i) =>
    block(x(-4 + i * 0.32), y(d), x(0.32) - x(0) - 0.5, y(0) - y(d), 'density-bar')).join('') +
    trace(Array.from({ length: 81 }, (_, i) => [x(-4 + i / 10), y(normal(-4 + i / 10))]), 'reference'))
  return {
    value: pct, caption, rows: [['分布', '区間内の割合'], ['シミュレーション', pct], ['標準正規分布', '約68.27%']],
    steps: [
      `同じ母集団から独立に${s.size}個ずつ採り、4,096個の平均を作る。母平均${fmt(model.mean)}を引き、母標準偏差${fmt(model.sd)}を標本サイズの平方根で割った値で標準化する。`,
      `中央の区間に入った標本平均は${central}件。表示範囲外の${outside}件も全体の分母に含める。有限回の試行なので、結果は正規分布の値へ単調には近づかない。`,
    ],
    figure: compact
      ? `<div class="entry-mean-plot">${histogram}</div>
        <details><summary>母集団の分布を見る</summary>${parentPlot(s.distribution, model)}</details>`
      : `<div class="clt-plots">${parentPlot(s.distribution, model)}${histogram}</div>`,
  }
}
