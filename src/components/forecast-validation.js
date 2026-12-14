import { dot, line, plot, timeline, trace } from '../visualizations/learning.js'
import { fmt, signed } from '../core/format.js'
import { releaseTimes } from '../experiments/forecast-validation.js'
import {
  availableAt,
  forecastAt,
  forecastQuantile,
  intervalEvaluation,
  mase,
  pinballLoss,
  rollingOrigins,
  timeSplit,
} from '../mathematics/forecast-validation.js'

const origins = { 4: '第4週末', 5: '第5週末', 6: '第6週末' }
const periods = { 1: '1週（直近値）', 2: '2週（季節ナイーブ）', 6: '6週（季節ナイーブ）' }
const horizons = { 1: '1週先', 2: '2週先', 3: '3週先' }
const nominal = { 80: '80%', 90: '90%', 95: '95%' }
const week = (i) => '第' + i + '週'
const quantity = (n) => (n === null ? fmt(n) : fmt(n) + '個')
const outcome = (value, caption, rows, steps, figure) => ({ value, caption, rows, steps, figure })

export function forecastValidationFields(s, id, input, select) {
  const group = (items) => `<div class="series-fields">${items.join('')}</div>`
  if (s.sales)
    return [
      id !== 'rolling-origin' && select('予測起点', 'origin', s.origin, origins),
      (id === 'naive-forecast' || id === 'rolling-origin') &&
        select('予測期間', 'horizon', s.horizon, horizons),
      id !== 'chronological-split' &&
        select(
          '季節周期',
          'period',
          s.period,
          id === 'rolling-origin' ? { 1: periods[1], 2: periods[2] } : periods,
        ),
    ]
      .filter(Boolean)
      .join('')
  if (s.scenarios)
    return [
      '<details><summary>需要シナリオと重みを編集</summary>',
      group(
        s.scenarios.map((x, i) => input('需要' + (i + 1) + '（個）', 'scenarios', x, 0, 9999, i)),
      ),
      group(s.weights.map((w, i) => input('重み' + (i + 1), 'weights', w, 0, 9999, i))),
      '</details>',
      group([input('分位水準（%）', 'percentile', s.percentile, 1, 99)]),
    ].join('')
  if (s.lower)
    return (
      select('区間の名目被覆水準', 'nominal', s.nominal, nominal) +
      '<details><summary>実績と区間を編集</summary>' + s.actual
        .map(
          (x, i) =>
            `<fieldset><legend>${week(i + 7)}</legend>${group([
              input('実績（個）', 'actual', x, 0, 9999, i),
              input('下限（個）', 'lower', s.lower[i], 0, 9999, i),
              input('上限（個）', 'upper', s.upper[i], 0, 9999, i),
            ])}</fieldset>`,
        )
        .join('') + '</details>'
    )
  return group([
    input('実績（個）', 'observed', s.observed, 0, 9999),
    input('予測（個）', 'prediction', s.prediction, 0, 9999),
    input('分位水準（%）', 'percentile', s.percentile, 1, 99),
  ])
}

function history(s, id) {
  const [origin, horizon, period] = [Number(s.origin), Number(s.horizon), Number(s.period)]
  const { train, test } = timeSplit(s.sales, origin)
  if (id === 'chronological-split') {
    const usable = availableAt(releaseTimes, origin)
    return outcome(
      `訓練${train.length}週・評価${test.length}週`,
      '第7週に関する入力の利用可否',
      [
        ['第7週の情報', '利用可能になる週', '起点での利用'],
        ...releaseTimes.map((f) => [
          f.name,
          week(f.availableOn),
          usable.includes(f) ? '可能' : '不可',
        ]),
      ],
      [
        `訓練は第1〜${origin}週、評価は${week(origin + 1)}〜${week(s.sales.length)}。評価用実績は予測を確定した後で照合する。`,
        '将来の週に関する情報でも、計画が起点時点で確定済みなら使用可能。実績の確定時点を遡って使うことはできない。',
      ],
      timeline(s.sales, { split: origin, title: 'どこまでを訓練に使う？', note: '実線が訓練。境界の右側（破線）は評価用の実績。' }),
    )
  }
  const a = forecastAt(s.sales, origin, horizon, period)
  const b = forecastAt(s.sales, origin, horizon)
  const rows = [
    ['起点と対象', '予測（個）', '実績（個）', '誤差（個）'],
    ...[
      ['選んだ周期', a],
      ['直近値', b],
    ].map(([name, f]) => [
      name,
      fmt(f.prediction),
      f.actual,
      f.error === null ? fmt(null) : signed(f.error),
    ]),
  ]
  return outcome(quantity(a.prediction), `${week(origin)}末から${week(a.target)}を予測`, rows, [
    `起点までの販売は ${train.join('、')} 個。季節周期は${period}週。実績${a.actual}個は誤差の照合に使う。`,
    a.prediction === null
      ? '起点までに1周期分の観測がそろっていません。'
      : `予測対象と季節の位置が同じ直近の観測は${week(origin - period + 1 + ((horizon - 1) % period))}、${a.prediction}個。`,
  ], timeline(s.sales, { split: origin, forecasts: [a], title: '予測と実績の縦の差が誤差',
    note: '起点までが実線、評価に使う実績が破線。金色の点が予測で、縦線は実績との差。' }))
}

function rolling(s) {
  const horizon = Number(s.horizon)
  const period = Number(s.period)
  const result = rollingOrigins(s.sales, [4, 5, 6], horizon, period)
  return outcome(
    quantity(result.mae),
    '起点ごとの予測と実績',
    [
      ['起点→対象', '予測（個）', '実績（個）', '絶対誤差（個）'],
      ...result.rows.map((f) => [
        week(f.origin) + '→' + week(f.target),
        fmt(f.prediction),
        f.actual,
        fmt(f.error === null ? null : Math.abs(f.error)),
      ]),
    ],
    [
      `各起点で第1週から起点までの履歴を使う。${horizon}週先に固定し、全起点の絶対誤差を平均する。`,
      '比較する手法には同じ起点・対象週・予測期間を使う。隣接する起点の誤差が独立であると仮定する必要はない。',
    ],
    timeline(s.sales, { forecasts: result.rows, title: '各起点から同じ週数だけ先を予測',
      note: (period === 1 ? '通常のナイーブ予測。' : `周期${period}週の季節ナイーブ予測。`) +
        '破線は起点と予測点を結び、金色の縦線は実績との差を示します。' }),
  )
}

function scaled(s) {
  const origin = Number(s.origin)
  const { train, test } = timeSplit(s.sales, origin)
  const errors = test.map((actual) => actual - train.at(-1))
  const result = mase(train, errors, Number(s.period))
  return outcome(
    fmt(result.value),
    '試験誤差と訓練内の基準誤差',
    [
      ['集計', '計算に使う値（個）', '平均（個）'],
      ['評価の絶対誤差', errors.map(Math.abs).join('、'), fmt(result.mae ?? null)],
      [
        '訓練内の基準誤差',
        result.differences?.join('、') ?? '履歴不足',
        result.scale === undefined ? '—' : fmt(result.scale),
      ],
    ],
    [
      `評価の点予測は${week(origin)}末の直近値${train.at(-1)}個で固定。尺度の基準は、訓練期間内だけで選んだ周期${s.period}週の差の絶対値を平均する。`,
      result.reason ||
        `評価MAE ${fmt(result.mae)}個を、訓練内の平均基準誤差 ${fmt(result.scale)}個で割る。実際の計算には丸め前の値を使う。`,
    ],
    timeline(s.sales, { split: origin,
      forecasts: test.map((actual, i) => ({ origin, target: origin + i + 1, actual, prediction: train.at(-1) })),
      title: '評価に使う誤差と、尺度を作る期間',
      note: '金色は評価期間の誤差。分母の尺度は境界より左の訓練期間からだけ求める。' }),
  )
}

function quantile(s) {
  const result = forecastQuantile(s.scenarios, s.weights, Number(s.percentile))
  if (!result)
    return outcome(
      fmt(null),
      '需要シナリオ',
      [['需要（個）', '重み'], ...s.scenarios.map((x, i) => [x, s.weights[i]])],
      ['全シナリオの重みが0なので、条件付き分布を定義できません。'],
    )
  return outcome(
    quantity(result.value),
    '起点時点の情報を固定した需要分布',
    [
      ['需要（個）', '確率', '累積確率'],
      ...result.rows.map((r) => [
        r.x,
        r.mass + '/' + result.total,
        r.cumulative + '/' + result.total,
      ]),
    ],
    [
      `同じ需要値の重みを足し、小さい順に累積する。${s.percentile}%に初めて達する需要は${result.value}個。離散分布では、ここでの累積確率が指定水準を上回る場合がある。`,
    ],
    quantileChart(result, Number(s.percentile)),
  )
}

function pinball(s) {
  const error = s.observed - s.prediction
  const tau = Number(s.percentile) / 100
  return outcome(
    quantity(pinballLoss(error, tau)),
    '分位予測の誤差と重み',
    [
      ['実績（個）', '予測（個）', '誤差（個）', '損失の重み'],
      [s.observed, s.prediction, signed(error), error < 0 ? fmt(1 - tau) : fmt(tau)],
    ],
    [
      error === 0
        ? '実績と予測が一致するので損失は0。'
        : `誤差は実績−予測で${signed(error)}個。${error > 0 ? '過小予測' : '過大予測'}なので、誤差の絶対値に${error > 0 ? '分位水準' : '1から分位水準を引いた値'}を掛ける。`,
    ],
    lossChart(error, tau),
  )
}

function intervals(s, id) {
  const coverage = id === 'interval-coverage'
  const alpha = (100 - Number(s.nominal)) / 100
  const rows = s.actual.map((actual, i) => ({ actual, lower: s.lower[i], upper: s.upper[i] }))
  const result = intervalEvaluation(rows, alpha)
  if (!result)
    return outcome(
      fmt(null),
      '入力した区間（個）',
      [['実績', '下限', '上限'], ...rows.map(({ actual, lower, upper }) => [actual, lower, upper])],
      ['下限が上限を上回る区間があるため、評価値を定義できません。'],
    )
  return outcome(
    coverage ? fmt((100 * result.countCovered) / rows.length) + '%' : quantity(result.meanScore),
    `名目${s.nominal}%の閉区間の評価`,
    [
      ['対象週', '実績', '区間（個）', ...(coverage ? ['被覆'] : ['幅', '加算罰則'])],
      ...result.scored.map((r, i) => [
        week(i + 7),
        r.actual,
        r.lower + '〜' + r.upper,
        ...(coverage ? [r.inside ? '内' : '外'] : [fmt(r.width), fmt(r.penalty)]),
      ]),
    ],
    coverage
      ? [
          `下限・上限と等しい値を含め、${result.countCovered}件を全${rows.length}件で割る。名目水準は予測側の設定で、観測された被覆率とは別。`,
          '水準を変更する操作は区間を自動で作り直さないため、入力した区間の被覆率は変わらない。',
        ]
      : [
          `区間内では幅だけ。外れた場合は近い端までの距離に 2 ÷ ${fmt(alpha)} を掛け、幅に足す。`,
          `各週のスコア（${result.scored.map((r) => fmt(r.score)).join('、')}個）を平均する。同じ名目水準で比較する。`,
        ],
    intervalChart(result.scored),
  )
}

function quantileChart(result, threshold) {
  const values = result.rows.map((r) => r.x)
  const min = Math.max(0, values[0] - 5), max = values.at(-1) + 5
  const steps = [[min, 0]]
  let previous = 0
  for (const r of result.rows) {
    const level = 100 * r.cumulative / result.total
    steps.push([r.x, previous], [r.x, level])
    previous = level
  }
  steps.push([max, 100])
  return plot({ xRange: [min, max], yRange: [0, 100], xTicks: values, yTicks: [0, 50, 100],
    xLabel: '需要（個）', yLabel: '累積確率（%）', title: '指定水準に初めて届く需要を見る',
    note: '破線が指定水準。段差の部分で指定水準を飛び越えることがある。' }, (x, y) =>
      line(x(min), y(threshold), x(max), y(threshold), 'guide') +
      trace(steps.map(([v, pct]) => [x(v), y(pct)]), 'actual') +
      dot(x(result.value), y(100 * result.rows.find(({ x }) => x === result.value).cumulative / result.total), 'forecast'))
}

function lossChart(error, tau) {
  const span = Math.max(10, Math.ceil(Math.abs(error) / 5) * 5)
  const ymax = Math.ceil(span * Math.max(tau, 1 - tau))
  return plot({ xRange: [-span, span], yRange: [0, ymax], xTicks: [-span, 0, span], yTicks: [0, ymax],
    xLabel: '誤差（個）', yLabel: '損失（個）', title: '過大と過小で罰則の傾きが違う',
    note: '左は過大予測、右は過小予測。金色の点が現在の入力。' }, (x, y) =>
    trace([-span, 0, span].map((e) => [x(e), y(pinballLoss(e, tau))]), 'actual') +
    dot(x(error), y(pinballLoss(error, tau)), 'forecast'))
}

function intervalChart(rows) {
  const max = Math.max(10, Math.ceil(Math.max(...rows.flatMap((r) => [r.actual, r.upper])) / 10) * 10)
  return plot({ xRange: [6.5, 9.5], yRange: [0, max], xTicks: [7, 8, 9], yTicks: [0, max / 2, max],
    xLabel: '週', yLabel: '販売（個）', title: '区間の幅と実績が外れた位置',
    note: '紫の線が予測区間。点が実績で、区間外は金色。端点は区間に含む。' }, (x, y) =>
      rows.map((r, i) => line(x(i + 7), y(r.lower), x(i + 7), y(r.upper), 'interval') +
        dot(x(i + 7), y(r.actual), r.inside ? 'actual' : 'outside-dot', 5)).join(''))
}

export const forecastValidationLabs = {
  'naive-forecast': { readout: '選んだ周期の基準予測', calculate: history },
  'chronological-split': { readout: '起点で分けた期間', calculate: history },
  'rolling-origin': { readout: '起点を通した平均絶対誤差', calculate: rolling },
  mase: { readout: 'MASE（単位なし）', calculate: scaled },
  'quantile-forecast': { readout: '指定水準の分位予測', calculate: quantile },
  'pinball-loss': { readout: 'ピンボール損失', calculate: pinball },
  'interval-coverage': { readout: '実績の被覆率', calculate: intervals },
  'interval-score': { readout: '平均区間スコア', calculate: intervals },
}
