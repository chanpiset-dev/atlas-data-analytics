const t = String.raw
export default {
  id: 'pinball-loss',
  key: 'ピンボール損失',
  label: 'Pinball loss',
  tags: '分位点損失 非対称 損失 quantile loss 過大 過小',
  q: '過小予測を重く扱うと、損失はどう変わる？',
  motive: '80%分位予測が同じ10個だけ過小または過大だったとき、損失を比べる。',
  definition: {
    text: '分位水準に応じて、過小予測と過大予測の絶対誤差に別の重みを置く損失。',
    symbols: t`実績を @y@、分位予測を @q@、水準を @0<\tau<1@ とする。符号付き誤差を @e=y-q@ とし、損失を @\rho_\tau(e)@ と書く。`,
    formula: t`\rho_\tau(e)=\begin{cases}\tau e,&e\ge0,\\(1-\tau)(-e),&e<0.\end{cases}`,
    reading:
      '水準が0.5なら絶対誤差の半分。水準が高いほど同じ量の過小予測に重い罰則が付く。比較では同じ水準と評価対象を使う。',
  },
  properties: ['FV6'],
  lead: 'FV6',
  application: {
    goal: '80%分位予測の誤差を採点する',
    example: '実績20個、予測10個。別の予測は30個。',
    reading: '誤差は＋10個と−10個。80%水準なら損失は8個と2個で、過小予測の方が大きい。',
    limit:
      '平均損失で比較するときは、同じ観測・水準・予測期間を使う。異なる分位水準の損失を単純に比べて手法を選ばない。',
    preset: 'under',
  },
  quiz: {
    prompt: '80%水準で実績20個・予測10個の損失は？',
    choices: ['8個', '2個'],
    answer: 0,
    hint: '実績−予測が正。',
    why: '過小予測なので10×0.8＝8個。',
  },
  challenge: {
    prompt: '実績と分位予測が一致したら損失は？',
    choices: ['0', '水準と同じ値'],
    answer: 0,
    hint: '誤差は0です。',
    why: 'どの水準でも誤差0の損失は0。',
    ref: 'FV6',
  },
}
