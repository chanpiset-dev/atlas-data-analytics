export default {
  id: 'mae',
  key: 'MAE',
  label: '平均絶対誤差',
  q: '平均で何個外れる？',
  intro: 'ずれの向きを無視して、大きさを平均する。全商品を同じ重みで数える。',
  tags: '大きさ 個数 距離',
  motive: '平均誤差がゼロでも、商品ごとには外れている。向きを消して大きさを測る。',
  definition: {
    text: '誤差の絶対値を商品ごとに求め、その平均を取る。',
    formula: '\\mathrm{MAE}=\\frac{1}{n}\\sum_{i=1}^n |e_i|',
    reading: '商品あたりに外れた個数を表す。過不足の向きは失われる。',
  },
  worked: {
    operation: '誤差から絶対値へ',
    aggregate: '絶対値を平均',
    interpret: () => '過不足の向きを無視した、1商品あたりの平均。',
  },
  observation: ({ m }) =>
    m.abs.every((v) => v === m.abs[0])
      ? 'ずれの大きさが揃い、RMSE と一致。'
      : 'ずれの大きさに差があり、RMSE の方が大きくなります。',
  properties: ['A1', 'A2', 'A3', 'L1', 'A4'],
  lead: 'A2',
  challenge: {
    prompt: '誤差が−10、＋10、＋10個。MAEとRMSEは等しい？',
    choices: ['等しい', '異なる'],
    answer: 0,
    why: 'ずれの大きさは全て10個。符号は違っても等号が成り立ちます。',
    ref: 'A3',
  },
  application: {
    goal: '1個あたりの負担が一定のとき',
    example:
      '3商品で合計30個のずれなら平均10個。1個あたりの費用が同じなら配分によらず総費用も同じ。',
    limit: '欠品と余剰で費用が異なるときは過不足別の費用も計算する。',
    preset: '誤差を配分',
  },
  quiz: {
    ref: 'A1',
    prompt: '誤差が −4、+4、0 個の MAE は？',
    choices: ['0 個', '8/3 個'],
    answer: 1,
    why: '絶対値の合計8個を3で割る。',
  },
}
