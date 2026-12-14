const t = String.raw
export const meanConvergence = t`\begin{gathered}
Z_n=\frac{\bar X_n-\mu}{\sigma/\sqrt n}\\[.4em]
Z_n\xrightarrow[n\to\infty]{d}\mathcal N(0,1)
\end{gathered}`
export default {
  id: 'central-limit-theorem',
  key: '中心極限定理',
  label: 'Central limit theorem',
  tags: 'CLT 正規近似 分布収束 標本平均 標準化',
  q: '標準化した平均の分布は、いつ正規分布に近づく？',
  motive: '母集団分布を選び、標本サイズを1から増やして平均の分布がどう変わるかを見る。',
  definition: {
    text: '独立同分布の観測では、条件のもとで標準化した標本平均の分布が標本サイズの増加につれて標準正規分布へ近づく。',
    symbols: t`@X_1,X_2,\ldots@ を平均 @\mu@、分散 @0<\sigma^2<\infty@ の独立同分布の観測とし、最初の @n@ 件の平均を @\bar X_n@ とする。@\mathcal N(0,1)@ は平均0、分散1の標準正規分布。`,
    formula: meanConvergence,
    equivalent: t`\lim_{n\to\infty}P(Z_n\le z)=\Phi(z)\qquad(z\in\mathbb R)`,
    reading:
      '収束するのは標本平均を標準化した量の分布。もとの観測分布が正規になるわけではない。有限の標本サイズに対する近似精度は分布と区間に依存する。',
  },
  properties: ['SC7'],
  lead: 'SC7',
  application: {
    goal: '標本平均の正規近似を吟味する',
    example: '作業時間に右裾の長い分布を仮定し、同じ母集団から独立に何日分かを選び、その平均を報告します。',
    reading:
      t`標準化は平均との差を標準誤差で割る操作です。たとえば @Z=1@ は、報告した平均が母平均を標準誤差1つ分だけ上回ることを表します。`,
    limit:
      '有限の標本サイズでは近似の精度は母集団の形や調べる区間に依存します。依存や分散の仮定が成り立たないデータに、この型の定理は直接適用できない。',
    preset: 'small',
  },
  quiz: {
    prompt: '0か1の観測で @n@ を増やすと正規分布に近づく対象は？',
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
