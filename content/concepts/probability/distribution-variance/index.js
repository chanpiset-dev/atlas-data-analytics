const t = String.raw
export default {
  id: 'distribution-variance',
  key: '確率分布の分散',
  label: 'Variance of a distribution',
  tags: '母分散 確率変数 分散 二次モーメント Var',
  q: '期待値が同じ二つの分布で、損益の散らばりは？',
  motive: '期待値2円が同じ二つのプリセットを切り替え、分散を比べる。',
  definition: {
    text: '期待値からの偏差の二乗を、確率で重み付けして平均した量。',
    symbols: t`@X@ を離散確率変数、@x@ を取り得る値、@p_X(x)@ をその確率とする。期待値を @\mu=\mathbb{E}[X]@、分散を @\operatorname{Var}(X)@ と書く。和は取り得る値について取る。実験は有限個の値を扱い、定義は二次モーメント @\mathbb{E}[X^2]@ が有限の範囲を扱う。`,
    formula: t`\operatorname{Var}(X)=\sum_x (x-\mu)^2\,p_X(x)`,
    reading:
      t`単位は元の量の二乗。一般の定義は @\mathbb E[(X-\mu)^2]@ で、この式は離散分布の場合を表す。記述分散は観測値を等重みで集計し、ここではモデル上の各値に確率を重みとして置く。観測から推定する母分散の推定量は別の問い。`,
  },
  properties: ['PC8'],
  lead: 'PC8',
  application: {
    goal: '平均が同じ二案の損益を比べる',
    example: '一方は0、2、4円が確率1/4、1/2、1/4。他方は常に2円。',
    reading: t`ともに期待値2円。前者の分散は@4\times\frac14+0\times\frac12+4\times\frac14=2@円²。後者の分散は0円²。`,
    limit: '分散だけでは、不利な方向の損失がどれだけ起こるかまでは決まらない。',
    preset: 'spread',
  },
  quiz: {
    prompt: '0、2、4円が確率1/4、1/2、1/4で起こるとき、分散は？',
    choices: ['2円²', '4円²'],
    answer: 0,
    hint: '期待値は2円です。',
    why: '偏差の二乗4、0、4を対応する確率で重み付けすると2円²。',
  },
  challenge: {
    prompt: '常に2円なら分散は？',
    choices: ['2円²', '0円²'],
    answer: 1,
    hint: 'すべての偏差は0です。',
    why: '期待値も2円で、そこから離れることがないため分散は0。',
    ref: 'PC8',
  },
}
