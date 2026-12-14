import { byId } from '../core/registry.js'
import { fmt, signed } from '../core/format.js'
import { describe } from '../mathematics/descriptive.js'
import {
  aggregateErrors,
  empiricalCount,
  empiricalQuantile,
  spreadSummary,
  weightedAverage,
} from '../mathematics/descriptive-expansion.js'
import { expansionExamples } from '../experiments/descriptive-expansion.js'
import { cells, probabilityExamples } from '../experiments/probability.js'
import { probabilityFields, probabilityLabs } from './probability.js'
import { samplingExamples } from '../experiments/sampling.js'
import { samplingFields, samplingLabs } from './sampling.js'
import { forecastValidationExamples } from '../experiments/forecast-validation.js'
import { forecastValidationFields, forecastValidationLabs } from './forecast-validation.js'
import { eq, prose, sub } from './formula.js'
import { hasIntroPreview } from './intro-prototype.js'
import { meanFields, meanPlayback, meanResult, meanSizeField } from './mean-lab.js'

const products = ['A', 'A', 'B', 'B']
const weeks = ['第1週', '第2週', '第1週', '第2週']
const choices = {
  grain: { cell: '商品×週', product: '商品別', week: '週別', total: '全体' },
  scale: { 1: 'ダース', 12: '個' },
  row: { 1: '値1', 2: '値2', 3: '値3' },
}
const row = (name, data) => [name, ...data]
const unit = (x, label) => (x === null ? fmt(x) : fmt(x) + label)
const outcome = (value, steps, rows, caption) => ({ value, steps, rows, caption })

function weighted(s) {
  const value = weightedAverage(s.values, s.weights)
  const total = s.weights.reduce((a, b) => a + b, 0)
  const parts = s.values.map((v, i) => v * s.weights[i])
  return outcome(
    unit(value, '個'),
    value === null
      ? ['重みの合計が0なので、加重平均は定義できません。']
      : [
          `重みの合計は ${s.weights.join(' + ')} = ${total}。`,
          `重みを掛けた値の合計を割ると (${parts.map((x) => (x < 0 ? '(' + x + ')' : x)).join(' + ')}) ÷ ${total}。`,
        ],
    [
      row('商品', ['A', 'B', 'C']),
      row('値（個）', s.values),
      row('重み', s.weights),
      row('重み×値', parts),
    ],
    '商品別の値と重み',
  )
}

function grain(s) {
  const detail = s.actual.map((actual, i) => ({
    product: '商品' + products[i],
    week: weeks[i],
    actual,
    forecast: s.forecast[i],
  }))
  const groups = aggregateErrors(detail, s.grain)
  const total = groups.reduce((a, { error }) => a + Math.abs(error), 0)
  const fine = detail.reduce((a, { actual, forecast }) => a + Math.abs(actual - forecast), 0)
  return outcome(
    total + '個',
    [
      `同じ区分の明細をまとめ、合計実績から合計予測を引く。各区分の誤差の絶対値を足すと ${groups.map((g) => Math.abs(g.error)).join(' + ')} = ${total}個。`,
      `商品×週で先に絶対値を取ると合計${fine}個。現在の粒度との差は${fine - total}個。`,
    ],
    [
      row(
        '区分',
        groups.map((g) => g.key),
      ),
      row(
        '実績',
        groups.map((g) => g.actual),
      ),
      row(
        '予測',
        groups.map((g) => g.forecast),
      ),
      row(
        '誤差',
        groups.map((g) => signed(g.error)),
      ),
    ],
    '選んだ粒度の実績・予測・符号付き誤差（個）',
  )
}

function ranks(order) {
  return [
    row(
      '昇順の順位',
      order.map((_, i) => i + 1),
    ),
    row(
      '観測（個）',
      order.map(({ x }) => x),
    ),
    row(
      '累積割合（%）',
      order.map(({ x }) => fmt((100 * empiricalCount(order, x)) / order.length)),
    ),
  ]
}

function empirical(s) {
  const { order, n } = describe(s.values)
  const count = empiricalCount(order, s.threshold)
  return outcome(
    fmt((100 * count) / n) + '%',
    [
      `${s.threshold}個以下は${count}件。全${n}件で割ると ${count} ÷ ${n}。閾値に等しい観測を含む。`,
    ],
    ranks(order),
    '観測値以下の累積割合',
  )
}

function percentiles(s, id) {
  const { order, n } = describe(s.values)
  const at = (level) => {
    const p = level / 100
    const value = empiricalQuantile(order, p)
    const rank = order.findIndex((_, i) => (i + 1) / n >= p) + 1
    return {
      value,
      step: `${level}%では ${level}/100 × ${n} を切り上げて${rank}番目。観測値は${value}個。`,
    }
  }
  if (id === 'quantile') {
    const q = at(s.percentile)
    return outcome(q.value + '個', [q.step], ranks(order), '観測値以下の累積割合')
  }
  const lower = at(25),
    upper = at(75)
  const value = upper.value - lower.value
  return outcome(
    value + '個',
    [
      lower.step,
      upper.step,
      `四分位範囲は ${upper.value} − (${lower.value}) = ${value}個。全体の範囲は${order.at(-1).x - order[0].x}個。`,
    ],
    ranks(order),
    '観測値以下の累積割合',
  )
}

function spread(s, id) {
  const measurementUnit = choices.scale[s.scale] ?? '個'
  const values = s.values.map((v) => v * (Number(s.scale) || 1))
  const { mean, variance, sd, deviations, scores } = spreadSummary(values)
  const steps = [
    `合計を${values.length}件で割ると平均は${fmt(mean)}${measurementUnit}（表示値）。`,
    `丸め前の平均からの偏差を二乗して平均すると分散は${fmt(variance)}${measurementUnit}²。平方根を取ると標準偏差は${fmt(sd)}${measurementUnit}（表示値）。`,
  ]
  if (id === 'standard-score') {
    const i = Number(s.row) - 1
    steps.push(
      sd === 0
        ? '標準偏差が0なので、標準化得点は定義できません。'
        : `値${s.row}の偏差${fmt(deviations[i])}${measurementUnit}を、標準偏差${fmt(sd)}${measurementUnit}で割る。計算には丸め前の値を使う。`,
    )
  }
  return outcome(
    id === 'standard-score' ? fmt(scores[Number(s.row) - 1]) : unit(sd, measurementUnit),
    steps,
    [
      row(
        '観測',
        values.map((_, i) => '値' + (i + 1)),
      ),
      row(`値（${measurementUnit}）`, values),
      row(`偏差（${measurementUnit}）`, deviations.map(fmt)),
      row(
        `偏差²（${measurementUnit}²）`,
        deviations.map((d) => fmt(d * d)),
      ),
    ],
    '観測と平均からの差',
  )
}

const examples = { ...expansionExamples, ...probabilityExamples, ...samplingExamples, ...forecastValidationExamples }
const experiments = {
  ...probabilityLabs,
  ...samplingLabs,
  ...forecastValidationLabs,
  'weighted-mean': { readout: '加重平均（表示値）', calculate: weighted },
  'aggregation-grain': { readout: '絶対誤差の合計', calculate: grain },
  'empirical-distribution': { readout: '閾値以下の割合（表示値）', calculate: empirical },
  quantile: { readout: '指定した水準の分位点', calculate: percentiles },
  iqr: { readout: '四分位範囲', calculate: percentiles },
  'standard-deviation': { readout: '標準偏差（表示値）', calculate: spread },
  'standard-score': { readout: '標準化得点（表示値）', calculate: spread },
}

function input(label, key, value, min = -9999, max = 9999, index = 0) {
  return `<label>${label}<input type="number" required min="${min}" max="${max}"
    data-field="${key}" data-index="${index}" value="${value}"></label>`
}

function select(label, key, value, options) {
  return `<label>${label}<select data-field="${key}">${Object.entries(options)
    .map(
      ([id, name]) =>
        `<option value="${id}"${String(value) === id ? ' selected' : ''}>${name}</option>`,
    )
    .join('')}</select></label>`
}

function fields(s, id, guided) {
  if (guided && id === 'weighted-mean') return `<div class="entry-first-weight">${input('重みC', 'weights', s.weights[2], 0, 9999, 2)}
    <p>まずこの値を変えて、加重平均の動きを見ます。</p></div>
    <details><summary>実績とほかの重みを編集</summary>
      <div class="series-fields">${s.values.map((v, i) => input('商品' + 'ABC'[i] + '（個）', 'values', v, -9999, 9999, i)).join('')}</div>
      <div class="series-fields">${s.weights.slice(0, 2).map((w, i) => input('重み' + 'AB'[i], 'weights', w, 0, 9999, i)).join('')}</div>
    </details>`
  if (guided && id === 'conditional-probability') {
    return `<div class="entry-first-weight">${input('遅延のみの重み', 'weights', s.weights[1], 0, 9999, 1)}
      <p>まずこの重みを変え、遅延の中で欠品が占める割合を見ます。表のAは遅延、Bは欠品です。</p></div>
      <details><summary>ほかの区分を編集</summary><div class="series-fields">${[0, 2, 3].map(i =>
        input(cells[i], 'weights', s.weights[i], 0, 9999, i)).join('')}</div></details>`
  }
  if (forecastValidationLabs[id]) return forecastValidationFields(s, id, input, select)
  if (samplingLabs[id]) return samplingFields(s, id, input, select)
  if (probabilityLabs[id]) return probabilityFields(s, id, input, select)
  if (id === 'aggregation-grain')
    return (
      select('集計粒度', 'grain', s.grain, choices.grain) +
      `<div class="grain-inputs">${s.actual
        .map(
          (actual, i) =>
            `<fieldset><legend>商品${products[i]} · ${weeks[i]}</legend><div class="series-fields">${input('実績（個）', 'actual', actual, 0, 9999, i)}${input('予測（個）', 'forecast', s.forecast[i], 0, 9999, i)}</div></fieldset>`,
        )
        .join('')}</div>`
    )
  const units = id === 'standard-deviation' ? 'ダース' : '個'
  return (
    `<div class="series-fields">${s.values
      .map((v, i) =>
        input(
          (s.weights ? '商品' + 'ABC'[i] : '値' + (i + 1)) + `（${units}）`,
          'values',
          v,
          -9999,
          9999,
          i,
        ),
      )
      .join('')}</div>` +
    (s.weights
      ? `<div class="series-fields">${s.weights.map((w, i) => input('重み' + 'ABC'[i], 'weights', w, 0, 9999, i)).join('')}</div>`
      : '') +
    (s.threshold !== undefined
      ? `<div class="series-fields">${input('閾値（個）', 'threshold', s.threshold)}</div>`
      : '') +
    (s.percentile !== undefined
      ? `<div class="series-fields">${input('水準（%）', 'percentile', s.percentile, 1, 100)}</div>`
      : '') +
    (s.scale !== undefined ? select('表示単位', 'scale', s.scale, choices.scale) : '') +
    (s.row !== undefined ? select('得点を求める観測', 'row', s.row, choices.row) : '')
  )
}

function table({ rows, caption }) {
  const [headers, ...body] = rows
  return `<div class="summary-table"><table><caption>${caption}</caption>
    <thead><tr>${headers.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${body
      .map(
        ([header, ...cells]) =>
          `<tr><th scope="row">${header}</th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`,
      )
      .join('')}</tbody>
    </table></div>`
}

// Keep the comparison control next to the figure, while preserving the editable model.
const primaryFields = {
  'aggregation-grain': ['grain'],
  'empirical-distribution': ['threshold'],
  quantile: ['percentile'],
  iqr: [['values', 3]],
  'standard-deviation': ['scale'],
  'standard-score': ['row'],
  'event-probability': ['event'],
  'event-independence': [['weights', 0]],
  'bayes-theorem': [['weights', 2]],
  'random-variable': ['selected'],
  'discrete-distribution': [['values', 2]],
  expectation: [['weights', 0]],
  'distribution-variance': ['example'],
  'joint-distribution': ['given'],
  covariance: ['example'],
  'pearson-correlation': ['example'],
  'random-sample': ['mode'],
  'sampling-distribution': ['mode', 'size'],
  'standard-error': ['mode', 'size'],
  'naive-forecast': ['period'],
  'rolling-origin': ['horizon', 'period'],
  mase: ['period'],
  'quantile-forecast': ['percentile'],
  'pinball-loss': ['observed', 'percentile'],
  'interval-coverage': ['example'],
  'interval-score': ['example', 'nominal'],
}

function prioritizeControls(root, fields) {
  const controls = root.querySelector('.entry-primary-controls')
  for (const [field, index] of fields) {
    const indexSelector = index === undefined ? '' : `[data-index="${index}"]`
    const label = root.querySelector(`[data-field="${field}"]${indexSelector}`).closest('label')
    controls.append(label)
  }
  const extra = root.querySelector('[data-entry-presets]')
  for (const group of extra.querySelectorAll('fieldset, .series-fields, .presets, details')) {
    if (!group.querySelector('input, select, button')) group.remove()
  }
}

export function mountSummary() {
  const root = document.querySelector('#series')
  const worked = document.querySelector('#worked')
  const saved = new Map()
  let id, key, tab, state, timer
  function pause() {
    clearInterval(timer)
    timer = undefined
    const play = root.querySelector('[data-play]')
    if (play) {
      play.disabled = false
      root.querySelector('[data-pause]').disabled = true
    }
  }
  function example(next) {
    const presetsOpen = root.querySelector('[data-entry-presets]')?.open
    pause()
    key = next
    state = { grain: 'cell', ...structuredClone(examples[id][key]) }
    mount()
    if (presetsOpen) root.querySelector('[data-entry-presets]').open = true
  }

  const compactMean = () => tab === 'lab' && id === 'central-limit-theorem' && hasIntroPreview(id)
  function render() {
    const result = root.querySelector('.summary-result')
    const valid = [...root.querySelectorAll('input')].every((input) => input.validity.valid)
    if (!valid) {
      result.innerHTML = '<p role="status">入力欄を確認してください。</p>'
      if (tab === 'worked') worked.textContent = '入力欄を確認してください。'
      return
    }
    const sampleSlider = root.querySelector('.sample-slider output')
    if (sampleSlider) sampleSlider.value = String(state.size)
    const { readout, calculate } = experiments[id]
    const data = compactMean() ? meanResult(state, true) : calculate(state, id)
    const showTable = !data.figure || (id === 'chronological-split' && tab === 'lab' && hasIntroPreview(id))
    const breakdown = showTable ? table(data) : `<details><summary>数値で確認する</summary>${table(data)}</details>`
    result.innerHTML = `${data.figure ?? ''}<div class="row"><b>${readout}</b><strong class="readout" role="status">${data.value}</strong></div>${data.value === '定義不可' ? prose(data.steps.at(-1)) : ''}${breakdown}`
    if (tab === 'worked')
      worked.innerHTML =
        sub('今のデータで計算する') +
        eq(byId.get(id).definition.formula) +
        data.steps.map(prose).join('') +
        prose(`結果は ${data.value}。`)
  }

  function mount() {
    if (root.hidden) return
    const presets = id === 'central-limit-theorem' ? '' : `<div class="presets">${select(
        'データの例',
        'example',
        key,
        Object.fromEntries(Object.entries(examples[id]).map(([k, v]) => [k, v.name])),
      )}
        <button class="reset">↺ 初期値</button></div>`
    const result = '<div class="summary-result"></div>'
    const guided = tab === 'lab' && hasIntroPreview(id)
    const primary = guided && primaryFields[id]
    const startWithControl = guided && ['conditional-probability', 'chronological-split'].includes(id)
    const body = compactMean()
      ? meanSizeField(state) + meanPlayback() + result + meanFields(state, input, select, false)
      : primary
        ? `<div class="entry-primary-controls"></div>${id === 'standard-error' ? meanPlayback() : ''}${result}
          <details data-entry-presets><summary>実験の条件と初期化</summary>${presets}${fields(state, id, guided)}</details>`
        : startWithControl
        ? fields(state, id, guided) + result + `<details data-entry-presets><summary>例を切り替える</summary>${presets}</details>`
        : presets + fields(state, id, guided) + result
    const workedLabel = hasIntroPreview(id) ? '別の具体例で計算する →' : '今の値で計算する →'
    root.innerHTML = `<div class="box summary-lab">
      ${body}
      <button class="action" data-go="${tab === 'lab' ? 'worked' : 'lab'}">${tab === 'lab' ? workedLabel : '実験に戻る →'}</button></div>`
    if (primary) prioritizeControls(root, primary.map(field => typeof field === 'string' ? [field] : field))
    const reset = root.querySelector('.reset')
    if (reset) reset.onclick = () => {
      example(key)
      root.querySelector('.reset').focus()
    }
    for (const control of root.querySelectorAll('[data-field]')) {
      control.oninput = () => {
        const field = control.dataset.field
        if (field === 'example') {
          example(control.value)
          root.querySelector('[data-field="example"]').focus()
          return
        }
        if (field === 'distribution') {
          pause()
          state.distribution = control.value
          mount()
          root.querySelector('[data-field="distribution"]').focus()
          return
        }
        if (id === 'standard-error' && field === 'mode') {
          state.mode = control.value
          if (state.mode === 'without') state.size = Math.min(4, Number(state.size))
          mount()
          root.querySelector('[data-field="mode"]').focus()
          return
        }
        const value =
          control instanceof HTMLInputElement
            ? control.value === ''
              ? ''
              : control.valueAsNumber
            : control.value
        if (Array.isArray(state[field])) state[field][Number(control.dataset.index)] = value
        else state[field] = value
        render()
      }
    }
    const play = root.querySelector('[data-play]')
    if (play) {
      const slider = root.querySelector('[data-field="size"]')
      const update = (n) => {
        state.size = n
        slider.value = n
        render()
      }
      play.onclick = () => {
        if (timer) return
        if (state.size >= Number(slider.max)) update(1)
        play.disabled = true
        root.querySelector('[data-pause]').disabled = false
        timer = setInterval(() => {
          update(Number(state.size) + 1)
          if (state.size >= Number(slider.max)) pause()
        }, 130)
      }
      root.querySelector('[data-pause]').onclick = pause
      root.querySelector('[data-restart]').onclick = () => {
        pause()
        update(id === 'standard-error' ? Number(examples[id][key].size) : 1)
      }
    }
    render()
  }

  return {
    pause,
    show(next, section, enter) {
      if (enter && id) saved.set(id, this.snapshot())
      if (enter) {
        id = next
        const prior = saved.get(next)
        key = prior?.key ?? byId.get(id).application.preset
        state = prior?.state ?? { grain: 'cell', ...structuredClone(examples[id][key]) }
      }
      tab = section
      root.hidden = !['lab', 'worked'].includes(tab)
      mount()
    },
    example,
    snapshot: () => structuredClone({ key, state }),
    restore(snapshot) {
      key = snapshot.key
      state = snapshot.state
    },
  }
}
