const t = String.raw
export default {
  id: 'event-probability',
  key: '事象と確率',
  label: 'Event and probability',
  tags: '事象 標本空間 等確率 補事象',
  q: 'どの結果をひとまとまりにして確率を測る？',
  motive: '遅延・欠品の4区分に与える重みを変え、該当する区分の確率を足す。',
  definition: {
    text: '事象は、起こり得る結果の集合のうち、条件を満たす結果を集めたもの。有限個の結果について、事象の確率は含まれる各結果の確率の和になる。',
    symbols: t`全結果の集合を @\Omega@、一つの結果を @\omega@、事象を @A\subseteq\Omega@ とする。各結果の確率 @p_\omega@ は非負で、全結果で足すと1。@P(A)@ は事象 @A@ の確率。@\sum_{\omega\in A}@ は事象に含まれる結果についての和。`,
    formula: t`P(A)=\sum_{\omega\in A}p_\omega`,
    reading:
      '各結果が等確率と仮定できる場合は、該当件数を全結果数で割れる。4区分があるという情報だけでは、各区分の確率は決まらない。',
  },
  properties: ['PC1'],
  lead: 'PC1',
  application: {
    goal: '入荷遅延の見込みを整理する',
    example:
      '入荷遅延かつ欠品、遅延のみ、欠品のみ、どちらでもない、のモデル上の重みが10、20、5、65。',
    reading: t`入荷遅延は最初の2区分を含む。モデル上の確率は@(10+20)/100=30\%@。`,
    limit: '区分の件数が2種類でも、それだけで確率が @2/4@ になるわけではない。',
    preset: 'unequal',
  },
  quiz: {
    prompt: '遅延の重みが10＋20、全体が100なら遅延の確率は？',
    choices: ['30%', '50%'],
    answer: 0,
    hint: '該当区分の重みを足します。',
    why: '30÷100＝30%。',
  },
  challenge: {
    prompt: '遅延の確率が30%なら遅延しない確率は？',
    choices: ['70%', '30%'],
    answer: 0,
    hint: '補事象と合わせて全体になります。',
    why: '100%−30%＝70%。',
    ref: 'PC1',
  },
}
