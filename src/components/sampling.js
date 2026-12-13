import { fmt } from '../core/format.js'
import { eventMasses, probabilityRatio } from '../mathematics/probability.js'
import {
  meanStandardError,
  pairedMoments,
  sampleMeanDistribution,
  samplingPair,
  standardizedMean,
} from '../mathematics/sampling.js'

const modes = { iid: '復元抽出', without: '非復元抽出' }
const cells = ['遅延・欠品あり', '遅延のみ', '欠品のみ', 'どちらもなし']
const percent = (x) => (x === null ? fmt(null) : fmt(100 * x) + '%')
const result = (value, caption, rows, steps, figure) => ({ value, caption, rows, steps, figure })
const urn = '<p>4個の札に0、0、1、1と書く。各回、残っている札を等確率で1個選ぶ。</p>'

export function samplingFields(s, id, input, select) {
  if (s.weights) {
    const values = (key, label) =>
      `<fieldset><legend>${label}</legend><div class="series-fields">${s[key]
        .map((v, i) =>
          input(s.x ? '区分' + (i + 1) : cells[i], key, v, key === 'weights' ? 0 : -9999, 9999, i),
        )
        .join('')}</div></fieldset>`
    return (
      values('weights', '区分の重み') +
      (s.x
        ? values('x', '区分のX') + values('y', '区分のY')
        : select('条件', 'given', s.given, { yes: '入荷遅延あり', no: '入荷遅延なし' }))
    )
  }
  if (id === 'random-sample') return urn + select('抽出方法', 'mode', s.mode, modes)
  const sizes = id === 'central-limit-theorem' ? [4, 16, 64] : [2, 4]
  return (
    urn +
    (id === 'central-limit-theorem'
      ? '<p>毎回、選んだ札を戻す。</p>'
      : select('抽出方法', 'mode', s.mode, modes)) +
    select('標本サイズ', 'size', s.size, Object.fromEntries(sizes.map((n) => [n, n + '回'])))
  )
}

function joint(s) {
  const { total, both, a, b, complementA } = eventMasses(s.weights)
  const [ab, aOnly, bOnly, neither] = s.weights
  const yes = s.given === 'yes'
  const denominator = yes ? a : complementA
  const numerator = yes ? both : b - both
  return result(
    percent(probabilityRatio(numerator, denominator)),
    '遅延・欠品の同時確率と周辺確率（表示値）',
    [
      ['入荷遅延', '欠品あり', '欠品なし', '周辺確率'],
      ['あり', ...[ab, aOnly, a].map((x) => percent(probabilityRatio(x, total)))],
      ['なし', ...[bOnly, neither, complementA].map((x) => percent(probabilityRatio(x, total)))],
      ['周辺確率', ...[b, total - b, total].map((x) => percent(probabilityRatio(x, total)))],
    ],
    total === 0
      ? ['全区分の重みが0なので確率モデルを定義できません。']
      : [
          `4区分それぞれの重みを全重み${total}で割る。周辺確率は、別の変数の区分にわたって足す。`,
          denominator
            ? `選んだ行では欠品を含む重みが${numerator}、行の合計が${denominator}。条件付き確率は ${numerator} ÷ ${denominator}。`
            : '選んだ行の周辺確率は0なので、その行を条件とする確率は定義できません。',
        ],
  )
}

function paired(s, id) {
  const stat = pairedMoments(s.x, s.y, s.weights)
  const correlation = id === 'pearson-correlation'
  const rows = [
    ['区分', '1', '2', '3', '4'],
    ['X', ...s.x],
    ['Y', ...s.y],
    ['重み', ...s.weights],
  ]
  if (!stat)
    return result(fmt(null), '各区分の値と重み', rows, ['全区分の重みが0なので定義できません。'])
  const { xStats, yStats, products, covariance } = stat
  rows.push(['偏差の積', ...products.map(fmt)])
  const steps = [
    `重みを使って計算したXの期待値は${fmt(xStats.mean)}、Yの期待値は${fmt(yStats.mean)}（表示値）。`,
    `各区分の偏差の積を、その区分の確率で重み付けして足すと、共分散は${fmt(covariance)}（表示値）。`,
  ]
  if (correlation)
    steps.push(
      stat.correlation === null
        ? '少なくとも一方の標準偏差が0なので、相関は定義できません。'
        : `丸め前の共分散を、二つの標準偏差の積で割る。標準偏差の表示値はXが${fmt(Math.sqrt(xStats.variance))}、Yが${fmt(Math.sqrt(yStats.variance))}。`,
    )
  return result(
    fmt(correlation ? stat.correlation : covariance),
    '有限分布の組と偏差の積（表示値）',
    rows,
    steps,
  )
}

function pair(s) {
  const { joint, conditional, second } = samplingPair(s.mode)
  const reset = s.mode === 'iid'
  return result(
    percent(joint),
    '観測が1となる確率（表示値）',
    [
      ['条件', '確率'],
      ['1回目が1', '50%'],
      ['2回目が1', percent(second)],
      ['1回目が1のとき2回目も1', percent(conditional)],
    ],
    [
      reset
        ? '1回目の札を戻すと、2回目にも4個中2個が1。条件付き確率は2/4。'
        : '1回目が1なら、戻さない場合は残る3個中1個が1。条件付き確率は1/3。',
      `2回とも1となる確率は (2/4) × ${reset ? '(2/4) = 1/4' : '(1/3) = 1/6'}。`,
    ],
  )
}

function sampling(s) {
  const n = Number(s.size)
  const rows = sampleMeanDistribution(n, s.mode)
  const mass = rows.find((r) => r.k === n)?.probability ?? 0
  const steps = [
    '1の札を引いた回数を標本サイズで割ると各標本の平均になり、同じ平均になる標本の確率を足す。',
    s.mode === 'iid'
      ? `各順序付き結果の確率は (1/2)^${n}。1が同じ回数だけ現れる並びを数えて掛ける。`
      : `全4個の異なる札から${n}個を選ぶ組を等しく数える。1の札は2個しかないので、3回以上すべて1となる組はない。`,
  ]
  return result(
    percent(mass),
    '標本平均の分布（表示値）',
    [
      ['標本平均', '確率'],
      ...rows.map(({ mean, probability }) => [fmt(mean), percent(probability)]),
    ],
    steps,
  )
}

function standardError(s) {
  const n = Number(s.size)
  const se = meanStandardError(n, s.mode)
  return result(
    fmt(se),
    '標本平均の標準誤差（表示値）',
    [
      ['抽出方法', '標本サイズ', '標準誤差'],
      ...Object.entries(modes).map(([mode, name]) => [name, n, fmt(meanStandardError(n, mode))]),
    ],
    [
      '母集団は0、0、1、1。平均は1/2、分散は1/4、標準偏差は1/2。',
      s.mode === 'iid'
        ? `独立な観測の平均では分散を${n}で割り、標準誤差はその平方根になる。`
        : `この有限母集団では、復元抽出の標準誤差に √((4 − ${n}) / 3) を掛ける。全数なら平均は一定で標準誤差は0。`,
    ],
  )
}

function histogram(rows, step) {
  const extent = 4
  const bars = rows
    .map(({ z, probability }) => {
      const left = Math.max(-extent, z - step / 2)
      const right = Math.min(extent, z + step / 2)
      return right <= left
        ? ''
        : `<i class="${z > -1 && z <= 1 ? 'central' : ''}" style="left:${(left + extent) * 12.5}%;width:${(right - left) * 12.5}%;height:${probability * 200}%"></i>`
    })
    .join('')
  return `<figure class="sampling-histogram" aria-label="標準化した平均の正確な分布">
    <figcaption>縦は各離散点の確率（上端50%）。横は標準化した平均。金色は −1 より大きく 1 以下の点。</figcaption>
    <div class="sampling-bars" aria-hidden="true">${bars}</div>
    <div class="sampling-axis" aria-hidden="true"><span>−4</span><span>−2</span><span>0</span><span>2</span><span>4</span></div>
    <small>表示範囲外の裾も確率計算には含める。棒の高さは確率。</small>
    </figure>`
}

function limit(s) {
  const n = Number(s.size)
  const { rows, central, binWidth } = standardizedMean(n)
  return result(
    percent(central),
    '区間 −1 < Z ≤ 1 の確率（表示値）',
    [
      ['分布', '区間の確率'],
      [`有限標本 n＝${n}`, percent(central)],
      ['標準正規分布', '約68.27%'],
    ],
    [
      `0または1の札を独立に${n}回選ぶ。平均から母平均1/2を引き、平均の標準誤差 (1/2) ÷ √${n} で割る。`,
      '指定区間の標準化された離散点の確率を合計する。標準正規分布の値は同じ区間での確率で、有限標本の計算には用いていない。',
    ],
    histogram(rows, binWidth),
  )
}

export const samplingLabs = {
  'joint-distribution': { readout: '選んだ条件で欠品する確率', calculate: joint },
  covariance: { readout: '共分散（表示値）', calculate: paired },
  'pearson-correlation': { readout: '相関係数（表示値）', calculate: paired },
  'random-sample': { readout: '2回とも1になる確率', calculate: pair },
  'sampling-distribution': { readout: '標本平均が1になる確率', calculate: sampling },
  'standard-error': { readout: '選んだ方法での標準誤差', calculate: standardError },
  'central-limit-theorem': { readout: '区間 −1 < Z ≤ 1 の確率', calculate: limit },
}
