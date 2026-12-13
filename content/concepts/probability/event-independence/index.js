const t = String.raw
export default {
  id: 'event-independence',
  key: '事象の独立性',
  label: 'Event independence',
  tags: '独立 排反 同時確率 積',
  q: '遅延を知ると、欠品の確率は変わる？',
  motive: '4区分の重みを変えて、同時確率と周辺確率の積を比べる。',
  definition: {
    text: '二つの事象が独立とは、両方が起こる確率が、それぞれが起こる確率の積に等しいこと。',
    symbols: t`@A,B@ を同じ確率モデルの二つの事象とする。@A\cap B@ は両方が起こる事象で、@P@ は確率。`,
    formula: t`P(A\cap B)=P(A)P(B)`,
    reading:
      '確率0の事象を含んでも積の定義で判定できる。排反は同時に起こる結果がないこと。正の確率を持つ排反事象は独立でない。',
  },
  properties: ['PC3'],
  lead: 'PC3',
  application: {
    goal: '欠品と遅延を一つのモデルに置く',
    example: '遅延30%、欠品15%、両方10%。',
    reading: t`独立なら同時確率は@30\%\times15\%=4.5\%@。モデルの10%とは異なるため独立でない。`,
    limit: '独立でないことから、遅延が欠品の原因だとは結論できない。',
    preset: 'unequal',
  },
  quiz: {
    prompt: '遅延30%、欠品15%、両方10%。独立か？',
    choices: ['独立', '独立でない'],
    answer: 1,
    hint: '周辺確率の積は4.5%。',
    why: '同時確率10%と積4.5%が異なる。',
  },
  challenge: {
    prompt: 'Aの確率が0なら、AとBは積の定義で独立か？',
    choices: ['独立', '判定不可'],
    answer: 0,
    hint: '同時確率も0です。',
    why: '0＝0×P(B)を満たします。',
    ref: 'PC3',
  },
}
