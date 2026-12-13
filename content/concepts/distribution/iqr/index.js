import { observations } from '../notation.js'

const t = String.raw
export default {
  id: 'iqr',
  key: '四分位範囲',
  label: 'Interquartile range',
  tags: 'IQR Q1 Q3 四分位点 ロバスト 中央の幅',
  q: '25%分位点から75%分位点までの幅は？',
  motive: '最大値だけを100から200に増やして、四分位範囲と全体の範囲を見比べる。',
  definition: {
    text: '第3四分位点から第1四分位点を引いた幅。',
    symbols:
      observations +
      t` 経験分布が指定水準に初めて達する値を @Q(p)@ とする。第1・第3四分位点を @Q_1=Q(0.25)@、@Q_3=Q(0.75)@、四分位範囲を @\mathrm{IQR}@ と書く。`,
    formula: t`\mathrm{IQR}=Q_3-Q_1`,
    reading:
      '結果の単位は元の観測値と同じ。同値や少数例では、この区間に入る観測の割合が50%より大きくなることがある。',
  },
  properties: ['IQ1'],
  lead: 'IQ1',
  application: {
    goal: '一部の大口注文がある店舗を比較する',
    example: '10、40、60、100個の最大値が200個に増えた。',
    reading: '全体の幅は90個から190個に広がる。この例の四分位範囲は50個のまま。',
    limit: '端の注文が欠品に与える影響を判断するには、最大値や上側分位点も確認する。',
    preset: 'distinct',
  },
  quiz: {
    prompt: '10、40、60、100個の四分位範囲は？',
    choices: ['50個', '90個'],
    answer: 0,
    hint: 'この規約で第1・第3四分位点は10個・60個。',
    why: '60−10＝50個。90個は最大と最小の差。',
  },
  challenge: {
    prompt: '7個の観測が1件だけなら？',
    choices: ['0個', '7個'],
    answer: 0,
    hint: 'どちらの分位点も同じ。',
    why: '7−7＝0個。',
    ref: 'IQ1',
  },
}
