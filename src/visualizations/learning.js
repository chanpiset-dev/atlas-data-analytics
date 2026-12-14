import { fmt } from '../core/format.js'

const width = 440, height = 208
const left = 52, right = 424, top = 14, bottom = 167
export const line = (x1, y1, x2, y2, style = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${style}"/>`
export const dot = (x, y, style = 'actual', r = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" class="${style}"/>`
export const trace = (points, style) =>
  points.length ? `<polyline points="${points.map(([x, y]) => `${x},${y}`).join(' ')}" class="${style}"/>` : ''
export const block = (x, y, w, h, style) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${style}"/>`
const label = (x, y, value, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}">${value}</text>`

export function plotLegend(items) {
  return `<ul class="plot-legend" aria-label="凡例">${items.map(([style, text]) =>
    `<li><span class="legend-mark ${style}" aria-hidden="true"></span>${text}</li>`).join('')}</ul>`
}

export function plot({ xRange, yRange, xTicks, yTicks, xLabel, yLabel, title, note, legend }, draw) {
  const x = (value) => left + (value - xRange[0]) / (xRange[1] - xRange[0]) * (right - left)
  const y = (value) => bottom - (value - yRange[0]) / (yRange[1] - yRange[0]) * (bottom - top)
  return `<figure class="learning-figure"><figcaption><b>${title}</b>${note ? `<span>${note}</span>` : ''}${legend ? plotLegend(legend) : ''}</figcaption>
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}。横軸 ${xLabel}、縦軸 ${yLabel}">
      ${yTicks.map((v) => line(left, y(v), right, y(v), 'grid') + label(left - 7, y(v) + 4, fmt(v), 'end')).join('')}
      ${draw(x, y)}
      ${line(left, top, left, bottom, 'axis')}${line(left, bottom, right, bottom, 'axis')}
      ${xTicks.map((v) => label(x(v), bottom + 16, fmt(v))).join('')}
      ${label((left + right) / 2, height - 4, xLabel)}
      <text x="13" y="${(bottom + top) / 2}" text-anchor="middle" transform="rotate(-90 13 ${(bottom + top) / 2})">${yLabel}</text>
    </svg>
  </figure>`
}

export function pairedPlot(s, stats) {
  const points = s.x.flatMap((x, i) => s.weights[i] ? [{ x, y: s.y[i], weight: s.weights[i] }] : [])
  const extent = [Math.min(-2, ...points.flatMap((p) => [p.x, p.y])) - 0.4, Math.max(2, ...points.flatMap((p) => [p.x, p.y])) + 0.4]
  const ticks = [-2, -1, 0, 1, 2]
  return plot({
    xRange: extent, yRange: extent, xTicks: ticks, yTicks: ticks, xLabel: 'X', yLabel: 'Y',
    title: 'XとYの組を散布図にする',
    note: '点は正の確率がある組。破線はそれぞれの平均。点の大小は重みを表す。',
  }, (x, y) =>
    line(x(stats.xStats.mean), y(extent[0]), x(stats.xStats.mean), y(extent[1]), 'guide') +
    line(x(extent[0]), y(stats.yStats.mean), x(extent[1]), y(stats.yStats.mean), 'guide') +
    points.map((p) => dot(x(p.x), y(p.y), 'actual', 7 * Math.sqrt(p.weight / Math.max(...s.weights)))).join(''))
}

export function timeline(sales, { split, forecasts = [], title, note }) {
  const values = sales.concat(forecasts.filter((f) => f.prediction !== null).map((f) => f.prediction))
  const max = Math.max(5, Math.ceil(Math.max(...values) / 10) * 10)
  const observed = sales.map((v, i) => [i + 1, v])
  const train = split == null ? observed : observed.slice(0, split)
  const future = split == null ? [] : observed.slice(split - 1)
  return plot({
    xRange: [0.7, sales.length + 0.3], yRange: [0, max], xTicks: observed.map(([i]) => i),
    yTicks: [0, max / 2, max], xLabel: '週', yLabel: '販売（個）', title, note,
  }, (x, y) =>
    (split == null ? '' : block(x(split + 0.5), y(max), x(sales.length + 0.3) - x(split + 0.5), y(0) - y(max), 'zone') +
      line(x(split + 0.5), y(0), x(split + 0.5), y(max), 'guide')) +
    trace(train.map(([i, v]) => [x(i), y(v)]), 'actual') +
    trace(future.map(([i, v]) => [x(i), y(v)]), 'observed-future') +
    observed.map(([i, v]) => dot(x(i), y(v), split == null || i <= split ? 'actual' : 'observed-future', 3.5)).join('') +
    forecasts.filter((f) => f.prediction !== null).map((f) =>
      (split == null ? line(x(f.origin), y(sales[f.origin - 1]), x(f.target), y(f.prediction), 'guide') : '') +
      line(x(f.target), y(f.actual), x(f.target), y(f.prediction), 'error-mark') +
      dot(x(f.target), y(f.prediction), 'forecast', 5)).join(''))
}
