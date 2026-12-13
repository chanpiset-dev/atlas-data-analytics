const t = String.raw
export default {
  id: 'central-limit-theorem',
  key: '中心極限定理',
  label: 'Central limit theorem',
  tags: 'CLT 正規近似 分布収束 標本平均 標準化',
  q: '標準化した平均の分布は、いつ正規分布に近づく？',
  motive: '標本サイズ4、16、64を切り替え、離散点の確率と標準正規分布の区間確率を比べる。',
  definition: {
    text: '独立同分布の観測では、条件のもとで標準化した標本平均の分布が標本サイズの増加につれて標準正規分布へ近づく。',
    symbols: t`@X_1,X_2,\ldots@ を平均 @\mu@、分散 @0<\sigma^2<\infty@ の独立同分布の観測とする。標本平均を @\bar X_n@、標準誤差 @\sigma/\sqrt n@ で標準化した量を @Z_n@ とする。@\Phi(z)@ は平均0、分散1の標準正規分布で @z@ 以下となる確率。`,
    formula: t`Z_n=\frac{\bar X_n-\mu}{\sigma/\sqrt n},\qquad \lim_{n\to\infty}P(Z_n\le z)=\Phi(z)\quad(z\in\mathbb R)`,
    reading:
      '収束するのは標本平均を標準化した量の分布。もとの観測分布が正規になるわけではない。有限の標本サイズに対する近似精度は分布と区間に依存する。',
  },
  properties: ['SC7'],
  lead: 'SC7',
  application: {
    goal: '標本平均の正規近似を吟味する',
    example: '独立に0か1を等確率で選び、4回の標本平均を標準化する。',
    reading:
      '有限標本の −1 < Z ≤ 1 の確率は、1が2個または3個となる確率10/16＝62.5%。標準正規分布では約68.27%。',
    limit:
      '標本サイズを大きくしても、有限の段差は残る。依存や分散の仮定が成り立たないデータに、この型の定理は直接適用できない。',
    preset: 'small',
  },
  quiz: {
    prompt: '0か1の観測でnを増やすと正規分布に近づく対象は？',
    choices: ['標準化した標本平均の分布', '各観測の分布'],
    answer: 0,
    hint: '各観測は0か1のままです。',
    why: '定理は標準化した平均の分布について述べています。',
  },
  challenge: {
    prompt: '母分散が0なら、この式で標準化できる？',
    choices: ['できる', 'できない'],
    answer: 1,
    hint: '分母には母標準偏差が入ります。',
    why: '母標準偏差0なら分母も0。',
    ref: 'SC7',
  },
}
