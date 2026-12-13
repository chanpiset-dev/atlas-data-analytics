const t = String.raw
export default {
  id: 'discrete-distribution',
  key: '離散確率分布',
  label: 'Discrete distribution',
  tags: '確率質量関数 PMF 有限台 分布',
  q: '同じ数値になる結果の確率をどうまとめる？',
  motive: '遅延のみと欠品のみの値をそろえたり離したりして、値ごとの確率を確かめる。',
  definition: {
    text: '離散確率変数が取る各値に確率を対応させたもの。実験は有限個の値に限定する。',
    symbols: t`@X@ を離散確率変数、@x@ を候補値、@P@ を確率とする。@p_X(x)@ は @X=x@ となる確率である。和は取り得る相異なる値について取る。`,
    formula: t`p_X(x)=P(X=x),\qquad p_X(x)\ge 0,\qquad \sum_x p_X(x)=1`,
    reading:
      '値が同じ結果の確率は足し合わせる。確率0の値は、正の確率を持つ値だけを表示する表から省略できる。',
  },
  properties: ['PC6'],
  lead: 'PC6',
  application: {
    goal: '損益の確率表を作る',
    example: '4区分の重み1、2、1、0に損益0、2、2、4円を割り当てる。',
    reading: '重みを値ごとに集計すると0円が1、2円が3。重み4で割ると確率は@1/4@ と @3/4@で、合計は1。',
    limit: '丸めた表示値で合計が1に見えない場合は、元の分数や丸め前の値で確認する。',
    preset: 'refunds',
  },
  quiz: {
    prompt: 'このモデルで2円になる確率は？',
    choices: ['1/4', '3/4'],
    answer: 1,
    hint: '2円に対応する区分は2つあります。',
    why: '重み2と1を足し、全重み4で割ります。',
  },
  challenge: {
    prompt: '4円に対応する区分の重みが0なら、4円の確率は？',
    choices: ['0', '1/4'],
    answer: 0,
    hint: '区分数で割ると等確率と仮定したことになります。',
    why: '確率は0÷4＝0。',
    ref: 'PC6',
  },
}
