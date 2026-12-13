const t = String.raw
export default {
  id: 'expectation',
  key: '期待値',
  label: 'Expected value',
  tags: '平均 期待値 期待損益 加重平均 E(X)',
  q: '起こり得る値を、確率で重み付けすると？',
  motive: '値を固定して重みを変え、単純に値をならした場合と比べる。',
  definition: {
    text: '確率を重みにした加重平均。ここでは有限個の値を取る確率変数を扱う。',
    symbols: t`@X@ が取る相異なる値を @x@、その確率を @p_X(x)@ とする。確率の総和は1で、和は全候補値について取る。期待値を @\mathbb{E}[X]@ と書く。`,
    formula: t`\mathbb{E}[X]=\sum_x x\,p_X(x)`,
    reading:
      '単位は元の値と同じ。観測平均は実際に得た値を平均し、期待値は確率モデルの値と確率から計算する。期待値自体が起こるとは限らない。',
  },
  properties: ['PC7'],
  lead: 'PC7',
  application: {
    goal: '対策案の期待損益を比較する',
    example: '損益0円と2円が、それぞれ確率1/4と3/4で起こるモデルを考える。',
    reading: t`期待値は@0\times\frac14+2\times\frac34=1.5@円。各候補値を1種類ずつ数えた等重みの平均は1円。`,
    limit: '一度の実施で1.5円が得られるわけではない。損益のばらつきは分布や分散で別に確認する。',
    preset: 'refunds',
  },
  quiz: {
    prompt: '0円が1/4、2円が3/4なら期待値は？',
    choices: ['1.5円', '1円'],
    answer: 0,
    hint: '値と確率を掛けて足します。',
    why: '0×1/4＋2×3/4＝1.5円。',
  },
  challenge: {
    prompt: 'このモデルで1.5円は実際に起こる？',
    choices: ['起こる', '起こらない'],
    answer: 1,
    hint: '正の確率を持つ値を確認します。',
    why: '起こる値は0円または2円。期待値は分布の中心を表す。',
    ref: 'PC7',
  },
}
