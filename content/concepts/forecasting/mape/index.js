export default {
  id: 'mape',
  key: 'MAPE',
  label: '平均絶対百分率誤差',
  q: '商品ごとのずれは平均何％？',
  intro: 'ずれの大きさを各商品の実績で割り、その割合を同じ重みで平均する。',
  tags: '割合 パーセント 小さい 比率 相対',
  motive: '10個のずれは、実績10個と100個の商品でどれほど違うか。',
  definition: {
    text: '各商品の絶対誤差をその実績で割り、比率を等しい重みで平均する。',
    formula: '\\mathrm{MAPE}_{\\%}=\\frac{100}{n}\\sum_{i=1}^n\\frac{|e_i|}{y_i}',
    reading: '各商品が同じ重みを持つ。実績が小さいほど同じ1個の影響が大きい。',
  },
  worked: {
    operation: '誤差から実績に対する比へ',
    aggregate: '3つの比を平均して百分率に変換',
    interpret: () => '各商品の誤差率が同じ重みで結果に入る。',
  },
  observation: () => '実績が小さいほど同じ1個のずれが大きく効きます。',
  properties: ['scale-invariance'],
  application: {
    goal: '商品ごとの相対的な精度を比べる',
    example:
      '実績10個と100個の2商品を考える。モデル甲の絶対誤差が1個と20個なら、誤差率は10%と20%。乙が4個と5個なら40%と5%。',
    limit:
      'ゼロ実績を除けば対象が変わる。実績1個のずれが大きく効くため、少量品を分けた結果も併記する。',
    preset: '小さい実績',
    comparison: 'model-ranking',
  },
  quiz: {
    prompt: '実績も予測も0の商品の誤差率は？',
    choices: ['0%', '定義できない'],
    answer: 1,
    why: '0 を 0 で割ることはできない。',
  },
}
