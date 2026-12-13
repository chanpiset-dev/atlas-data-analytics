const t = String.raw
export default {
  id: 'standard-error',
  key: '標準誤差',
  label: 'Standard error',
  tags: 'SE 標本平均の標準偏差 推定 精度 有限母集団補正',
  q: '標本サイズを増やすと、標本平均の精度はどう変わる？',
  motive: '復元と非復元で同じ4個を選ぶ設定から、標本平均がどの程度ぶれるか比較する。',
  definition: {
    text: '標準誤差は統計量の標本分布の標準偏差。ここでは標本平均の標準誤差を扱う。',
    symbols: t`標本サイズを @n@、標本平均を @\bar X_n@ とする。各観測が独立同分布で有限な母標準偏差を @\sigma@ とするとき、@\operatorname{Var}@ は分散、@\operatorname{SE}@ は標準誤差。`,
    formula: t`\operatorname{SE}(\bar X_n)=\sqrt{\operatorname{Var}(\bar X_n)}=\frac{\sigma}{\sqrt n}`,
    reading:
      '観測値自体の散らばりと、平均の散らばりを区別する。依存する標本には共分散が影響する。母標準偏差が未知で標本標準偏差を使う場合は、標準誤差の推定になる。',
  },
  properties: ['SC6'],
  lead: 'SC6',
  application: {
    goal: '平均値の報告精度を比べる',
    example: '母標準偏差が0.5で、独立な抽出を4回または16回行う。',
    reading:
      '平均の標準誤差は0.25から0.125に減る。同じ4個の有限母集団を非復元で全数調査する場合は0。',
    limit:
      '同じ店舗や週にまとまった観測は独立でない場合がある。そのまま標準偏差を件数の平方根で割ると精度を見誤る。',
    preset: 'iid',
  },
  quiz: {
    prompt: '独立同分布で標本サイズを4倍にするとSEは？',
    choices: ['半分', '4分の1'],
    answer: 0,
    hint: '分母は標本サイズの平方根。',
    why: '平方根は2倍になるので標準誤差は半分。',
  },
  challenge: {
    prompt: '有限母集団を全数非復元抽出したとき、標本平均のSEは？',
    choices: ['0', '母標準偏差と同じ'],
    answer: 0,
    hint: '全件を調べた平均は抽出の順序で変わりません。',
    why: '標本平均が一定なので、その標準偏差は0。',
    ref: 'SC6',
  },
}
