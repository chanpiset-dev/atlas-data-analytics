const t = String.raw
export default {
  id: 'interval-coverage',
  key: '予測区間の被覆率',
  label: 'Prediction interval coverage',
  tags: '予測区間 被覆確率 名目水準 校正 カバレッジ',
  q: '提示した区間に実績は何件入った？',
  motive: '幅の違う二つの案を切り替えて、端点も含めた区間内の件数を数える。',
  definition: {
    text: '評価対象のうち、実績が対応する予測区間に入った割合。ここでは区間の両端を含む。',
    symbols: t`評価件数を @n>0@、事例番号を @i@、実績を @y_i@、予測区間の下限と上限を @\ell_i\le u_i@ とする。@\mathbf 1\{\cdot\}@ は条件が真なら1、そうでなければ0。被覆率を @\widehat C@ と書く。`,
    formula: t`\widehat C=\frac1n\sum_{i=1}^{n}\mathbf 1\{\ell_i\le y_i\le u_i\}`,
    reading:
      '名目水準は予測時の設定、被覆率は実績による集計。観測数・予測期間・対象を記録し、同じ名目水準で比較する。',
  },
  properties: ['FV7'],
  lead: 'FV7',
  application: {
    goal: '80%予測区間の実績との対応をみる',
    example: '実績10・20・30個に区間@[10,12], [15,22], [20,25]@を出した。',
    reading: '前2件は入っている。10個は端点で被覆される。被覆率は@2/3@で約66.67%。',
    limit: '評価件数が少ないと観測された被覆率は粗い。幅や外れの大きさを別に確認する。',
    preset: 'narrow',
  },
  quiz: {
    prompt: '下限と実績が同じ場合は被覆に含める？',
    choices: ['含める', '含めない'],
    answer: 0,
    hint: 'ここで採用する区間は閉区間です。',
    why: '下限も上限も区間に含まれます。',
  },
  challenge: {
    prompt: '名目80%の区間でも3件中2件しか入らなければ観測被覆率は？',
    choices: ['80%', '約66.67%'],
    answer: 1,
    hint: '観測件数から計算します。',
    why: '2÷3なので約66.67%。',
    ref: 'FV7',
  },
}
