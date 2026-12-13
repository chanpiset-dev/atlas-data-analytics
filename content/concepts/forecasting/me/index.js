export default {
  id: 'me',
  key: 'ME',
  label: '平均誤差',
  q: '全体に多め？ 少なめ？',
  intro: '符号を残して平均する。過大予測と過小予測は互いに打ち消し合う。',
  tags: '偏り 方向 バイアス 相殺',
  motive: '多めと少なめの予測が混在するとき、全体がどちらに偏るかを調べる。',
  definition: {
    text: '符号を残したまま、全商品の誤差を平均する。',
    formula: '\\mathrm{ME}=\\frac{1}{n}\\sum_{i=1}^n e_i',
    reading: '正なら平均的に過小。ゼロでも個々の的中は保証されない。',
  },
  worked: {
    operation: '実績 − 予測',
    aggregate: '符号を残して平均',
    interpret: ({ m }) =>
      m.me === 0
        ? '合計では過不足がない。'
        : m.me > 0
          ? '平均では予測が少ない。'
          : '平均では予測が多い。',
  },
  observation: ({ m, display, sum }) =>
    Math.abs(sum(m.e)) < sum(m.abs)
      ? '過不足が相殺。ずれの大きさは平均 ' + display(m, 'mae') + '。'
      : '過不足の相殺はありません。',
  properties: ['M1', 'M2', 'M3', 'M4'],
  lead: 'M2',
  challenge: {
    hint: '先に平均を取る場合と、先に絶対値を取る場合を比べましょう。',
    prompt: '誤差が−10、＋10、0個。MEの絶対値はMAEと等しい？',
    choices: ['等しい', '小さい'],
    answer: 1,
    why: '正負が相殺し、MEは0個、MAEは約6.67個です。',
    ref: 'M3',
  },
  application: {
    goal: '合計は合っているのに、なぜ品薄になる？',
    example:
      'Aは予測が10個多く、Bは10個少ない。Cは的中。実績と予測はどちらも合計150個で、MEは0個です。',
    reading:
      '倉庫全体では数量の偏りが見えません。一方、予測どおりに用意して商品を代替できないなら、Aの余りでBの不足は補えません。',
    limit:
      '総量の修正は保留し、商品別に誤差の向きを確認します。相殺される前のずれはMAEで平均約6.67個です。',
    preset: '相殺',
  },
  quiz: {
    hint: '大きさが同じで、向きが逆の誤差を足すとどうなりますか。',
    prompt: 'ME がゼロなら全商品が的中？',
    choices: ['必ず的中', '限らない'],
    answer: 1,
    why: '−10 と +10 は相殺する。',
  },
}
