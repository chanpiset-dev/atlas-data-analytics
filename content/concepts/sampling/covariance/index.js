const t = String.raw
export default {
  id: 'covariance',
  key: '共分散',
  label: 'Covariance',
  tags: '共変動 同時分布 偏差の積 Cov',
  q: '二つの量は、平均から同じ向きにずれやすい？',
  motive: '散布図の点が、二つの平均を示す破線のどちら側にあるかを見比べる。',
  definition: {
    text: '二つの変数の、それぞれの平均との差の積を平均したもの。確率モデルでは同時分布の確率で重み付けする。',
    symbols: t`@X,Y@ を有限二次モーメントを持つ確率変数とする。期待値を @\mathbb E@、各平均を @\mu_X=\mathbb E[X]@、@\mu_Y=\mathbb E[Y]@ と書く。`,
    formula: t`\operatorname{Cov}(X,Y)=\mathbb E[(X-\mu_X)(Y-\mu_Y)]`,
    reading:
      '同方向の偏差の組は正、逆方向の組は負の寄与を持つ。単位は両変数の単位の積。0でも、非線形な依存が残る場合がある。',
  },
  properties: ['SC2'],
  lead: 'SC2',
  application: {
    goal: '需要の変化と損益の動き方を見る',
    example: '@X@ は @-1,0,1@ を等確率で取り、@Y=X^2@ とします。',
    reading: '@X@ が @0@ 以外なら @Y=1@。@Y@ は @X@ で決まりますが、左右の偏差の積の符号が逆で、共分散は @0@ になります。',
    limit:
      '共分散の大きさは変数の単位に依存する。線形でない関係や因果関係を確認するには、別の情報が必要。',
    preset: 'dependent',
  },
  quiz: {
    prompt: '共分散が0なら、二つの変数は必ず独立？',
    choices: ['はい', 'いいえ'],
    answer: 1,
    hint: '@Y=X^2@ という例を考えます。',
    why: '@X@ の値で @Y@ が決まっていても、積の正負が相殺されることがある。',
  },
  challenge: {
    prompt: '両変数がそれぞれの平均より下の区分では、偏差の積は？',
    choices: ['正', '負'],
    answer: 0,
    hint: '負と負を掛けます。',
    why: '両方が負なので、積は正。',
    ref: 'SC2',
  },
}
