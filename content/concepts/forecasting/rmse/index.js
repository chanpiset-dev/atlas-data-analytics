export default {
  id: 'rmse',
  key: 'RMSE',
  label: '二乗平均平方根誤差',
  q: '大外れを重く見る？',
  intro: 'ずれを二乗して平均し、平方根で個数に戻す。大きなずれほど二乗の影響が強い。',
  tags: '大きさ 外れ値 大きい ミス',
  motive: '合計で同じ30個のずれでも、1商品に集中するほど重く評価したい。',
  definition: {
    text: '誤差を二乗し、平均してから平方根を取る。',
    formula: '\\mathrm{RMSE}=\\sqrt{\\frac{1}{n}\\sum_{i=1}^n e_i^2}',
    reading: '単位は個に戻る。大きなずれほど二乗の合計に強く影響する。',
  },
  worked: {
    operation: '誤差から二乗へ',
    aggregate: '二乗平均の平方根を取る',
    interpret: ({ m, display }) => '同じデータの MAE は ' + display(m, 'mae') + '。',
  },
  observation: ({ m, fmt, sum }) =>
    sum(m.sq)
      ? '最大の正方形は総面積の ' + fmt((100 * Math.max(...m.sq)) / sum(m.sq)) + '%。'
      : '全て的中。正方形の面積は全て 0。',
  properties: ['R1', 'R2', 'R3', 'L1', 'R4'],
  lead: 'R2',
  challenge: {
    prompt: '誤差が−10、＋10、＋10個。MEの絶対値とRMSEは等しい？',
    choices: ['等しい', '異なる'],
    answer: 1,
    why: '方向が混ざり、MEは約3.33個、RMSEは10個です。',
    ref: 'R3',
  },
  application: {
    goal: '特定の商品にずれが集中すると困るとき',
    example:
      'ずれが10・10・10個から0・0・30個に変わると、MAEは10個のまま、RMSEは約17.32個に上がる。',
    limit: '実際の損失が二乗に比例するとは限らない。大外れの商品と発生理由も確認する。',
    preset: '誤差を配分',
  },
  quiz: {
    ref: 'R1',
    prompt: '誤差の大きさが2倍になると、その二乗は？',
    choices: ['2倍', '4倍'],
    answer: 1,
    why: '2倍した値を二乗すると 2 × 2 倍。',
  },
}
