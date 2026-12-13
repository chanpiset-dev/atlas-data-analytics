const t = String.raw
export default {
  id: 'conditional-probability',
  key: '条件付き確率',
  label: 'Conditional probability',
  tags: '条件付き 分母 条件付き割合 P(B|A)',
  q: '入荷が遅れた場合だけを見ると欠品は何割？',
  motive: '遅延の区分だけを残すと、全体での欠品確率とどう変わるか調べる。',
  definition: {
    text: '条件を満たす結果の中で、もう一つの事象が起こる確率。条件によって計算の基準になる全体が変わる。',
    symbols: t`@A@ を条件となる事象、@B@ を確率を知りたい事象とし、@A\cap B@ を両方起こる事象とする。@P@ は確率。@P(A)>0@ のとき、条件付き確率を @P(B\mid A)@ と書く。`,
    formula: t`P(B\mid A)=\frac{P(A\cap B)}{P(A)}`,
    reading:
      '分子は両方が起こる確率。分母は条件Aが起こる確率。P(A)=0の場合、この比は定義できない。',
  },
  properties: ['PC2'],
  lead: 'PC2',
  application: {
    goal: '遅延した入荷の中で欠品を見積もる',
    example: '100件に相当するモデルで、遅延30件相当、遅延と欠品がともにあるのは10件相当。',
    reading: '遅延が分かった段階で使う割合は@10/30@で、約33.33%。全体での同時発生割合は@10/100@。',
    limit:
      '条件を満たす範囲を同じ期間・同じ商品群にそろえる。少数の観測率をそのまま将来確率とみなすには仮定が要る。',
    preset: 'unequal',
  },
  quiz: {
    prompt: '遅延30、遅延かつ欠品10のとき、遅延を条件とした欠品確率は？',
    choices: ['10÷30', '10÷100'],
    answer: 0,
    hint: '分母は遅延が起こる区分です。',
    why: '条件の重み30のうち、欠品も起こる重みが10。',
  },
  challenge: {
    prompt: 'モデル上の遅延確率が0のとき、遅延を条件とする比は？',
    choices: ['0', '定義不可'],
    answer: 1,
    hint: '分母も0になります。',
    why: '0で割る比は定義できません。',
    ref: 'PC2',
  },
}
