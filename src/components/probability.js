import { fmt } from '../core/format.js'
import { cells } from '../experiments/probability.js'
import {
  areIndependent,
  discreteDistribution,
  eventMasses,
  moments,
  probabilityRatio,
} from '../mathematics/probability.js'

const events = {
  a: '入荷遅延 A',
  b: '欠品 B',
  both: 'A と B がともに起こる',
  complementA: 'A が起こらない',
}
const percent = (p) => (p === null ? fmt(null) : fmt(100 * p) + '%')
const undefinedModel = '全区分の重みが0なので、確率モデルを定義できません。'
const labels = {
  'event-probability': '選んだ事象の確率（表示値）',
  'conditional-probability': '遅延したときの欠品確率（表示値）',
  'event-independence': '入荷遅延と欠品の独立性',
  'bayes-theorem': '欠品したときの遅延確率（表示値）',
  'random-variable': '選んだ結果での損益',
  'discrete-distribution': '正の確率を持つ値',
  expectation: '期待値（表示値）',
  'distribution-variance': '確率分布の分散（表示値）',
}

export function probabilityFields(s, id, input, select) {
  const names = ['遅延と欠品', '遅延のみ', '欠品のみ', 'どちらもなし']
  const weights = s.weights.map((w, i) => input(names[i] + 'の重み', 'weights', w, 0, 9999, i))
  const values = s.values?.map((v, i) => input(names[i] + 'の損益（円）', 'values', v, -9999, 9999, i))
  return (
    '<p>A は入荷遅延、B は欠品。4区分の相対的な起こりやすさを整数の重みで設定する。</p>' +
    `<fieldset><legend>区分ごとの重み</legend><div class="series-fields">${weights.join('')}</div></fieldset>` +
    (values
      ? `<fieldset><legend>区分ごとの損益（円）</legend><div class="series-fields">${values.join('')}</div></fieldset>`
      : '') +
    (id === 'event-probability' ? select('事象', 'event', s.event, events) : '') +
    (id === 'random-variable' ? select('結果', 'selected', s.selected, names) : '')
  )
}

function readEvent(s, id, m) {
  const { total, both, a, b } = m
  if (total === 0) return [fmt(null), undefinedModel]
  if (id === 'event-probability') {
    const mass = m[s.event]
    return [
      percent(mass / total),
      `${events[s.event]}に含まれる重み${mass}を、全区分の重みの合計${total}で割る。`,
    ]
  }
  if (id === 'conditional-probability')
    return [
      percent(probabilityRatio(both, a)),
      a
        ? `Aが起こる区分だけを残すと、重みの合計は${a}。そのうちBも起こる重みは${both}なので ${both} ÷ ${a}。`
        : 'Aの確率が0なので、Aを条件とする比は定義できません。',
    ]
  if (id === 'bayes-theorem') {
    if (!b) return [fmt(null), 'Bの確率が0なので、Bを観察した後の遅延確率は定義できません。']
    return [
      percent(both / b),
      a
        ? `遅延したときの欠品確率は ${both}/${a}、遅延の確率は ${a}/${total}、欠品の確率は ${b}/${total}。ベイズの式に代入すると (${both}/${a}) × (${a}/${total}) ÷ (${b}/${total}) = ${both}/${b}。`
        : `遅延の確率が0なので、遅延と欠品が同時に起こる確率も0。欠品の確率 ${b}/${total} で割ると0。`,
    ]
  }
  return [
    areIndependent(m) ? '独立' : '独立でない',
    `積の定義で、同時に起こる確率 ${both}/${total} と周辺確率の積 (${a}/${total}) × (${b}/${total}) を比べる。分母を払うと ${both * total} と ${a * b}。表示の丸めを使わず判定する。`,
  ]
}

function readDistribution(s, id, m, rows) {
  const { total } = m
  const distribution = discreteDistribution(s.values, s.weights)
  if (distribution === null)
    return { value: fmt(null), steps: [undefinedModel], rows, caption: '区分と損益の対応' }
  const xs = distribution.map(({ x }) => x)
  const masses = distribution.map(({ mass }) => mass)
  const grouped = [
    ['損益（円）', ...xs],
    ['合計重み', ...masses],
    ['確率（正確な比）', ...masses.map((mass) => `${mass}/${total}`)],
  ]
  const steps = [
    `同じ損益になる区分の重みを足す。確率はそれぞれの重みの合計を全体の重み${total}で割った値。分子をすべて足すと${total}で、確率の総和は1。`,
  ]
  if (id === 'discrete-distribution')
    return {
      value: distribution.length + '種類',
      steps,
      rows: grouped,
      caption: '正の確率を持つ損益と確率',
    }
  const { mean, variance, squares } = moments(distribution)
  steps.push(
    `確率を重みとした加重平均の分母は1。整数の重みで計算するなら (${xs.map((x, i) => `(${x}) × ${masses[i]}`).join(' + ')}) ÷ ${total}。期待値は${fmt(mean)}円（表示値）。`,
  )
  if (id === 'distribution-variance') {
    grouped.push(['偏差の二乗（円²）', ...squares.map(fmt)])
    steps.push('各値から丸め前の期待値を引いて二乗し、対応する確率を掛けて足す。')
  }
  return {
    value: id === 'expectation' ? fmt(mean) + '円' : fmt(variance) + '円²',
    steps,
    rows: grouped,
    caption: '損益と対応する確率',
  }
}

export const probabilityLabs = Object.fromEntries(
  Object.entries(labels).map(([id, readout]) => [
    id,
    {
      readout,
      calculate(s) {
        const m = eventMasses(s.weights)
        const rows = [
          ['結果区分', ...cells],
          ['重み', ...s.weights],
        ]
        if (s.values) rows.push(['損益（円）', ...s.values])
        if (id === 'random-variable') {
          const i = Number(s.selected)
          return {
            value: s.values[i] + '円',
            steps: [
              `「${cells[i]}」を選ぶと損益は${s.values[i]}円。重みはこの対応に影響しない。確率の計算には合計が正の重みが必要。`,
            ],
            rows,
            caption: '区分と損益の対応',
          }
        }
        if (s.values) return readDistribution(s, id, m, rows)
        const [value, step] = readEvent(s, id, m)
        return { value, steps: [step], rows, caption: '入荷遅延と欠品の4区分' }
      },
    },
  ]),
)
