export default {
  id: 'error',
  key: '予測誤差',
  label: '実績 − 予測',
  q: '予測は何個ずれた？',
  intro: '実績から予測を引く。プラスは予測不足、マイナスは予測超過。',
  tags: '方向 不足 過剰 過大 過小 差',
  motive: '売れた数より多く用意したのか、足りなかったのか。差の向きまで残す。',
  definition: {
    text: '実績から予測を引いた差。',
    formula: 'e_i=y_i-\\hat y_i',
    reading: '正なら予測不足、負なら予測超過。単位は実績と同じ。',
  },
  worked: { operation: '実績 − 予測', aggregate: '' },
  properties: ['common-shift'],
  application: {
    goal: '補充の向きを決める',
    example: '実績80個、予測100個なら誤差は −20 個。過大予測の原因を調べる。',
    limit: '欠品で売れなかった分は販売実績に表れない。欠品履歴を先に確認する。',
    preset: '予測不足',
  },
  quiz: {
    prompt: '実績8個、予測12個。差は？',
    choices: ['−4 個', '+4 個'],
    answer: 0,
    why: '実績から予測を引く。8 − 12 = −4。',
  },
}
