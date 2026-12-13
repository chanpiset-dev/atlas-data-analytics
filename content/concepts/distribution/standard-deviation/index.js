import { observations } from '../notation.js'

const t = String.raw
export default {
  id: 'standard-deviation',
  key: '標準偏差',
  label: 'Standard deviation',
  tags: 'SD 記述標準偏差 散らばり ばらつき 元の単位',
  q: '分散の散らばりを元の単位で表すと？',
  motive: 'ダースから個へ単位を変え、標準偏差と分散がそれぞれ何倍になるか調べる。',
  definition: {
    text: '観測した値について、偏差の二乗平均の非負の平方根を取る。',
    symbols:
      observations +
      t` 算術平均を @\bar x@、件数 @n@ で割る記述分散を @V_n@ とする。@\sum@ は全件の和。標準偏差を @s_n@ と書く。`,
    formula: t`s_n=\sqrt{V_n}=\sqrt{\frac1n\sum_{i=1}^n(x_i-\bar x)^2}`,
    reading:
      '値が個なら分散は個²、標準偏差は個。全件同じなら0。ここでは観測値を記述し、母分散の推定は扱わない。',
  },
  properties: ['SD1'],
  lead: 'SD1',
  application: {
    goal: '店舗ごとの日販の散らばりを比較する',
    example: '同じ日の3店舗の販売が2、2、8ダース。平均4ダース、分散は8ダース²。',
    reading: '標準偏差は約2.83ダース。個で測ると約33.94個。どちらも同じ散らばりを表す。',
    limit:
      '店舗の規模が大きく異なる場合は、元の単位での散らばりと比較したい問いが合っているかを確認する。',
    preset: 'spread',
  },
  quiz: {
    prompt: '分散が9個²なら標準偏差は？',
    choices: ['3個', '3個²'],
    answer: 0,
    hint: '値だけでなく単位も確認します。',
    why: '9個²の非負の平方根は3個。',
  },
  challenge: {
    prompt: 'ダースを個に直すと標準偏差は何倍？',
    choices: ['12倍', '144倍'],
    answer: 0,
    hint: '144倍になる量は分散。',
    why: '分散が144倍になるので、標準偏差は12倍。',
    ref: 'SD1',
  },
}
