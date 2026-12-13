const t = String.raw
export default {
  id: 'pearson-correlation',
  key: 'ピアソン相関',
  label: 'Pearson correlation',
  tags: '相関係数 無相関 標準化 Pearson',
  q: '単位の違いを除いて線形な関係を比べるには？',
  motive: '右上がり、右下がり、U字型の点を見比べ、点の並び方と相関係数の関係を確かめる。',
  definition: {
    text: '共分散を二つの標準偏差の積で割った無次元の値。',
    symbols: t`有限二次モーメントを持つ @X,Y@ の標準偏差を @\sigma_X,\sigma_Y@ とする。両方が正のとき、共分散 @\operatorname{Cov}(X,Y)@ からピアソン相関 @\rho@ を求める。`,
    formula: t`\rho=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}`,
    reading:
      '範囲は−1から1。正なら正方向、負なら負方向の線形な関係を示す。どちらかが一定で標準偏差0なら定義できない。',
  },
  properties: ['SC3'],
  lead: 'SC3',
  application: {
    goal: '気温と需要の線形な動き方を比較する',
    example: '同じ観測の温度を摂氏から華氏へ換算する。',
    reading:
      '正の倍率と定数の加算による単位換算で、共分散と温度の標準偏差の倍率は打ち消し合う。ピアソン相関は同じ。',
    limit: 'データが曲線状なら相関が0に近くても予測に使える場合がある。',
    preset: 'aligned',
  },
  quiz: {
    prompt: '@Y=2X@ で @X@ の標準偏差が正なら、相関は？',
    choices: ['1', '2'],
    answer: 0,
    hint: '単位の伸び方は分子と分母で相殺されます。',
    why: '正の直線上にあるので相関は1。',
  },
  challenge: {
    prompt: '@Y@ が一定なら、@X@ との相関は？',
    choices: ['0', '定義不可'],
    answer: 1,
    hint: '@Y@ の標準偏差を考えます。',
    why: '分母が0なので定義できません。',
    ref: 'SC3',
  },
}
