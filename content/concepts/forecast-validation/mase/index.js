const t = String.raw
export default {
  id: 'mase',
  key: 'MASE',
  label: 'Mean absolute scaled error',
  tags: '平均絶対尺度誤差 スケール誤差 訓練 基準 ナイーブ',
  q: '売れ方の違う系列の誤差を、どんな基準で比べる？',
  motive: '訓練期間と評価MAEを固定し、通常法と季節ナイーブ法で基準誤差の尺度を比べる。',
  definition: {
    text: '評価期間のMAEを、訓練期間だけで算出したナイーブ法の平均絶対誤差で割る。季節周期を指定した場合は、訓練内でその周期だけ離れた値の差を使う。',
    symbols: t`@T@ は訓練期間の最後、@m\ge1@ は基準の周期、@y_t@ は観測値、@\mathrm{MAE}_{\text{評価}}@ は評価対象の絶対誤差の平均。少なくとも @T>m@ とし、分母が正のときに定義する。`,
    formula: t`\mathrm{MASE}=\frac{\mathrm{MAE}_{\text{評価}}}{\frac1{T-m}\sum_{t=m+1}^{T}|y_t-y_{t-m}|}`,
    reading:
      '分子と分母の単位が同じなので比に単位はない。1未満は評価MAEが訓練内基準誤差より小さいことを示す。評価期間の基準予測に必ず勝ったという意味ではない。',
  },
  properties: ['FV4'],
  lead: 'FV4',
  application: {
    goal: '店舗間で基準に対する誤差を比べる',
    example: '訓練内の平均基準誤差が4個、評価MAEが3個。',
    reading: 'MASEは0.75。販売を箱から個へ換算して両方を同じ倍率にしても値は同じ。',
    limit:
      '訓練履歴の長さや季節周期を明示する。分母が0の系列と正の系列を同じ規約で無条件に集約できない。',
    preset: 'seasonal',
  },
  quiz: {
    prompt: '評価MAE3個、訓練内の基準誤差4個。MASEは？',
    choices: ['0.75', '1.33'],
    answer: 0,
    hint: '評価MAEを訓練内の尺度で割ります。',
    why: '3÷4＝0.75。',
  },
  challenge: {
    prompt: '訓練内の基準誤差がすべて0なら？',
    choices: ['0', '定義不可'],
    answer: 1,
    hint: '分母の平均が0です。',
    why: 'この定義では分母が0なので未定義。',
    ref: 'FV4',
  },
}
