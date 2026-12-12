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
    prompt: '誤差が−10、＋10、0個。MEの絶対値はMAEと等しい？',
    choices: ['等しい', '小さい'],
    answer: 1,
    why: '正負が相殺し、MEは0個、MAEは約6.67個です。',
    ref: 'M3',
  },
  application: {
    goal: '全体の偏りを調べる',
    example: 'Aの過大10個とBの過小10個は相殺する。全体の調達量が合っても店舗別の補充は外れうる。',
    limit: 'MEと一緒にMAEを見る。符号の違う地域を一括で評価すると偏りを見落とす。',
    preset: '相殺',
  },
  quiz: {
    prompt: 'ME がゼロなら全商品が的中？',
    choices: ['必ず的中', '限らない'],
    answer: 1,
    why: '−10 と +10 は相殺する。',
  },
}
