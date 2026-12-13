import { observations } from '../notation.js'

const t = String.raw
export default {
  id: 'quantile',
  key: '分位点',
  label: 'Quantile',
  tags: '百分位 パーセンタイル 順位 逆累積',
  q: '観測の半分以上に届く最初の値は？',
  motive: '50%から75%に変えて、必要な順位がどこへ移動するか確かめる。',
  definition: {
    text: 'ここでは経験分布の累積割合が、指定した水準に初めて達する観測値を分位点とする。',
    symbols:
      observations +
      t` @F_n(t)@ は閾値 @t@ 以下の割合。対象水準を @p@ とし、@0<p\le1@ とする。分位点を @Q(p)@ と書く。`,
    formula: t`Q(p)=\min\{t\in\mathbb{R}:F_n(t)\ge p\}`,
    reading:
      '昇順の順位から求める。補間する規約もあるため、比較では規約をそろえる。偶数件の中央値に中央2値の平均を用いる規約とは、値が異なることがある。',
  },
  properties: ['QT1'],
  lead: 'QT1',
  application: {
    goal: '少なくとも75%の納品を含む日数を調べる',
    example: '納品日数は2、3、3、8日。',
    reading: 'この規約で75%分位点は3日。3日より短い閾値では75%に届かない。',
    limit: '経験分布では同値の段差により、参照した水準より多い観測を含む場合がある。',
    preset: 'distinct',
  },
  quiz: {
    prompt: '10、40、60、100個の50%分位点は？',
    choices: ['40個', '50個'],
    answer: 0,
    hint: 'ここでは初めて50%に達する観測値。',
    why: '40個以下は2÷4。50個は中央2値を平均する別の規約での中央値。',
  },
  challenge: {
    prompt: '10、40、40、100個の75%分位点は？',
    choices: ['40個', '100個'],
    answer: 0,
    hint: '同じ値を各1件と数えます。',
    why: '3番目の観測は40個。',
    ref: 'QT1',
  },
}
