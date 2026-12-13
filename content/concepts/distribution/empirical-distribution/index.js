import { observations } from '../notation.js'

const t = String.raw
export default {
  id: 'empirical-distribution',
  key: '経験分布',
  label: 'Empirical distribution',
  tags: '経験累積分布 経験分布関数 ECDF 閾値 累積割合',
  q: '閾値以下の観測は全体の何割？',
  motive: '閾値を40から39に下げ、40と同じ値が2件あるときの段差を調べる。',
  definition: {
    text: '観測した値に1件ずつ同じ割合を割り当てた分布。ここでは閾値以下の累積割合で表す。',
    symbols:
      observations +
      t` 実数の閾値を @t@、閾値以下の件数を @N(t)@、対応する割合を @F_n(t)@ と書く。`,
    formula: t`F_n(t)=\frac{N(t)}{n}`,
    reading: '閾値と同じ値も数える。観測値の間では割合は一定で、空列では定義できない。',
  },
  properties: ['ED1'],
  lead: 'ED1',
  application: {
    goal: '納期基準を満たした割合を読む',
    example: '納品に2、3、3、8日かかった4件で、3日以内は3件。',
    reading:
      t`経験分布関数の3日での値は@3/4=75\%@。閾値を変えれば、別の納期基準を満たす割合も読める。`,
    limit: '過去に観測した4件の割合。将来の達成確率を推定するには、期間や対象の違いを検討する。',
    preset: 'ties',
  },
  quiz: {
    prompt: '10、40、40、100個で40個以下は何割？',
    choices: ['25%', '75%'],
    answer: 1,
    hint: '40個と等しい2件も含めます。',
    why: '該当するのは3件で、3÷4＝75%。',
  },
  challenge: {
    prompt: '同じ列で80個以下は何割？',
    choices: ['75%', '80%'],
    answer: 0,
    hint: '40と100の間に観測はありますか。',
    why: '該当件数は3件のまま。閾値80と割合80%は別の量。',
    ref: 'ED1',
  },
}
