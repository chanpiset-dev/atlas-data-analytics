export default {
  id: 'wape',
  key: 'WAPE',
  label: '加重絶対百分率誤差',
  q: '総販売数に対して何％ずれた？',
  intro: 'ずれの大きさの合計を総実績で割る。',
  tags: '割合 パーセント 数量 比率 相対 全体',
  motive: '全商品で外れた個数は、総販売数の何％に相当するか。',
  definition: {
    text: '絶対誤差の合計を実績の合計で割る。',
    formula: '\\mathrm{WAPE}_{\\%}=100\\frac{\\sum_{i=1}^n|e_i|}{\\sum_{i=1}^n y_i}',
    reading: '絶対誤差を合計してから割るので、実績ゼロの商品も分子に含む。',
  },
  worked: {
    operation: '誤差から絶対値へ',
    aggregate: '合計同士の比を百分率に変換',
    interpret: ({ m, sum }) =>
      '総実績 ' + m.total + ' 個に対し、合計 ' + sum(m.abs) + ' 個のずれ。',
  },
  observation: ({ m }) =>
    m.y.includes(0)
      ? 'ゼロ実績の商品も分子に含みます。'
      : '実績の多い商品ほど誤差率の重みが大きくなります。',
  properties: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
  lead: 'W1',
  challenge: {
    hint: '寄与の分母は、その商品の実績と総実績のどちらでしょう。',
    calculation: '実績ゼロ',
    prompt: '実績0・予測20個で総実績は140個。WAPEへの寄与は？',
    choices: ['0ポイント', '約14.29ポイント'],
    answer: 1,
    why: '絶対誤差20個を総実績140個で割って100倍します。',
    ref: 'W4',
  },
  application: {
    goal: '倉庫全体で修正する個数を減らすには？',
    example:
      '合計110個の販売に対し、商品別に直す個数が少ない方を選びます。プラスとマイナスは相殺しません。',
    reading:
      '初期値ではModel Yに替えると商品Aのずれが3個増え、商品Bが15個減ります。合計で12個減るため、分母が同じWAPEはModel Yが小さくなります。',
    limit:
      '少量品の悪化を見逃さないよう、商品ごとの率も確認します。全商品の実績が0なら、絶対誤差の合計を報告します。',
    preset: '実績ゼロ',
    comparison: 'model-ranking',
  },
  quiz: {
    hint: 'WAPEはどの数量を分母に使いますか。',
    calculation: '問題の総実績',
    ref: 'W4',
    prompt: '実績が 0、10、20 個のとき WAPE は計算できる？',
    choices: ['できる', 'できない'],
    answer: 0,
    why: '総実績が30個で正だから計算できる。',
  },
}
